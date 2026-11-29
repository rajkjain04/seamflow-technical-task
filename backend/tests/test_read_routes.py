"""The read routes and the record DTO, with the database and storage replaced by fakes. No network."""

import asyncio
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient

from hotdog_api import records, storage
from main import app
from tests.helpers import classification

SHA = "1802dc4b9e2e718f8900ef31e04ff0f0a87911bc043f769e72541ac50cdc2320"
DTO_KEYS = {
    "id",
    "created_at",
    "verdict",
    "subject",
    "description",
    "explanation",
    "confidence",
    "content_safety",
    "criteria",
    "image",
    "thumb_b64",
    "model",
    "prompt_version",
    "schema_version",
    "policy_version",
    "latency_ms",
    "source",
}


def row(
    *, minutes_ago: int = 0, content_safety: str = "ok", verdict: str = "hot_dog", source: str = "upload"
) -> dict[str, Any]:
    """A database row as psycopg returns it. `result` comes back from jsonb with its keys reordered."""
    output = classification(content_safety=content_safety).model_dump()
    output["criteria"] = dict(sorted(output["criteria"].items(), key=lambda kv: (len(kv[0]), kv[0])))
    return {
        "id": uuid.uuid4(),
        "created_at": datetime(2026, 11, 29, 18, 0, tzinfo=UTC) - timedelta(minutes=minutes_ago),
        "verdict": verdict,
        "subject": output["subject"],
        "explanation": output["explanation"],
        "confidence": "high",
        "content_safety": content_safety,
        "consistent": True,
        "result": output,
        "image_sha256": SHA,
        "image_key": f"images/{SHA}.jpg",
        "image_bytes": 66991,
        "image_width": 1024,
        "image_height": 682,
        "thumb_b64": "dGh1bWI=",
        "model": "claude-opus-5-5",
        "prompt_version": "hotdog-classify-v2",
        "schema_version": "result-v2",
        "policy_version": "policy-v2",
        "latency_ms": 4074,
        "input_tokens": 2977,
        "output_tokens": 314,
        "source": source,
        "ip_hash": "0123456789abcdef",
    }


def test_the_dto_has_exactly_the_public_fields() -> None:
    record = row()
    dto = records.to_dto(record)
    assert set(dto) == DTO_KEYS
    assert dto["id"] == str(record["id"])
    assert dto["created_at"] == "2026-11-29T18:00:00+00:00"
    assert dto["image"] == {"sha256": SHA, "url": f"/api/images/{SHA}", "width": 1024, "height": 682}
    assert dto["thumb_b64"] == "dGh1bWI="
    assert list(dto["criteria"]) == ["real_food", "sausage", "split_bun", "assembled"]
    assert dto["criteria"]["sausage"] == {"met": True, "evidence": "sausage evidence"}
    for private in ("ip_hash", "input_tokens", "output_tokens", "image_key", "consistent", "result"):
        assert private not in dto


def test_a_sensitive_record_has_no_image_and_no_thumbnail() -> None:
    dto = records.to_dto(row(content_safety="sensitive"))
    assert dto["image"] is None
    assert dto["thumb_b64"] is None
    assert dto["content_safety"] == "sensitive"


def test_get_one_returns_the_record(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    record = row()

    async def get_classification(record_id: uuid.UUID) -> dict[str, Any] | None:
        return record if record_id == record["id"] else None

    monkeypatch.setattr(records, "get_classification", get_classification)
    res = client.get(f"/api/classifications/{record['id']}")
    assert res.status_code == 200
    assert res.json() == records.to_dto(record)

    missing = client.get(f"/api/classifications/{uuid.uuid4()}")
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "NOT_FOUND"

    malformed = client.get("/api/classifications/not-a-uuid")
    assert malformed.status_code == 400
    assert malformed.json()["error"]["code"] == "BAD_REQUEST"


def fake_list_page(rows: list[dict[str, Any]], seen: dict[str, Any]):
    """Stands in for `records.list_page`: slices `rows` the way LIMIT/OFFSET would."""

    async def list_page(page: int, page_size: int) -> tuple[list[dict[str, Any]], int]:
        seen.update(page=page, page_size=page_size)
        start = (page - 1) * page_size
        return [r | {"total_count": len(rows)} for r in rows[start : start + page_size]], len(rows)

    return list_page


def test_list_returns_numbered_pages(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    rows = [row(minutes_ago=m) for m in range(5)]
    seen: dict[str, Any] = {}
    monkeypatch.setattr(records, "list_page", fake_list_page(rows, seen))

    first = client.get("/api/classifications", params={"page_size": 2}).json()
    assert seen == {"page": 1, "page_size": 2}  # page defaults to 1
    assert [item["id"] for item in first["items"]] == [str(r["id"]) for r in rows[:2]]
    assert {k: first[k] for k in ("page", "page_size", "total", "total_pages")} == {
        "page": 1,
        "page_size": 2,
        "total": 5,
        "total_pages": 3,  # 5 records in pages of 2: 2 + 2 + 1
    }
    assert set(first["items"][0]) == DTO_KEYS  # the window column never reaches the client

    last = client.get("/api/classifications", params={"page": 3, "page_size": 2}).json()
    assert [item["id"] for item in last["items"]] == [str(rows[4]["id"])]
    assert last["page"] == 3

    past_the_end = client.get("/api/classifications", params={"page": 4, "page_size": 2}).json()
    assert past_the_end["items"] == []
    assert past_the_end["total"] == 5  # still known, so the page can send the reader back

    default = client.get("/api/classifications").json()
    assert seen == {"page": 1, "page_size": 25}
    assert (default["total_pages"], len(default["items"])) == (1, 5)


def test_an_empty_log_has_no_pages(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(records, "list_page", fake_list_page([], {}))
    body = client.get("/api/classifications").json()
    assert (body["items"], body["total"], body["total_pages"]) == ([], 0, 0)


@pytest.mark.parametrize(
    "params",
    [{"page": 0}, {"page": 100_001}, {"page": "two"}, {"page_size": 0}, {"page_size": 101}],
)
def test_list_rejects_out_of_range_paging(client: TestClient, params: dict[str, Any]) -> None:
    res = client.get("/api/classifications", params=params)
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "BAD_REQUEST"


def test_showcase_returns_sample_records_as_public_dtos(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    rows = [row(minutes_ago=m, source="sample", verdict=v) for m, v in ((0, "hot_dog"), (5, "not_hot_dog"))]
    seen: dict[str, Any] = {}

    async def list_showcase(limit: int = 6) -> list[dict[str, Any]]:
        seen["limit"] = limit
        return rows[:limit]

    monkeypatch.setattr(records, "list_showcase", list_showcase)
    res = client.get("/api/showcase")
    assert res.status_code == 200
    assert res.headers["cache-control"] == "public, max-age=60"
    assert seen["limit"] == 6  # the default
    body = res.json()
    assert set(body) == {"items"}
    assert body["items"] == [records.to_dto(r) for r in rows]  # the same DTO as one record
    for item in body["items"]:
        assert set(item) == DTO_KEYS
        assert item["source"] == "sample"
        assert item["image"]["url"] == f"/api/images/{SHA}"
    # Nothing private anywhere in the response, at any depth.
    for private in ("ip_hash", "0123456789abcdef", "input_tokens", "output_tokens", "image_key"):
        assert private not in res.text


def test_showcase_limit_is_bounded(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    seen: list[int] = []

    async def list_showcase(limit: int = 6) -> list[dict[str, Any]]:
        seen.append(limit)
        return []

    monkeypatch.setattr(records, "list_showcase", list_showcase)
    assert client.get("/api/showcase", params={"limit": 1}).json() == {"items": []}  # empty is not an error
    assert client.get("/api/showcase", params={"limit": 12}).status_code == 200
    assert seen == [1, 12]
    for bad in (0, 13, -1, "many"):
        res = client.get("/api/showcase", params={"limit": bad})
        assert res.status_code == 400
        assert res.json()["error"]["code"] == "BAD_REQUEST"
    assert seen == [1, 12]


def test_showcase_is_not_read_as_a_record_id(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    async def get_classification(record_id: uuid.UUID) -> dict[str, Any] | None:
        raise AssertionError("the record route must not handle /api/showcase")

    async def list_showcase(limit: int = 6) -> list[dict[str, Any]]:
        return []

    monkeypatch.setattr(records, "get_classification", get_classification)
    monkeypatch.setattr(records, "list_showcase", list_showcase)
    assert client.get("/api/showcase").json() == {"items": []}


def test_list_showcase_asks_only_for_curated_safe_consistent_records(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The query itself, with the connection replaced: the filters that keep uploads off the landing page."""
    seen: dict[str, Any] = {}

    class Cursor:
        async def fetchall(self) -> list[dict[str, Any]]:
            return []

    class Conn:
        async def execute(self, query: str, params: dict[str, Any]) -> Cursor:
            seen.update(query=" ".join(query.split()), params=params)
            return Cursor()

    @asynccontextmanager
    async def connect() -> AsyncIterator[Conn]:
        yield Conn()

    monkeypatch.setattr(records, "connect", connect)
    assert asyncio.run(records.list_showcase(limit=99)) == []
    assert seen["params"] == {"limit": 12}  # clamped even if a caller skips the route's validation
    for clause in (
        "c.source = 'sample'",
        "c.content_safety = 'ok'",
        "c.consistent",
        "DISTINCT ON (c.image_sha256)",
        "ORDER BY c.image_sha256, c.created_at DESC",
        "ORDER BY created_at DESC LIMIT %(limit)s",
    ):
        assert clause in seen["query"]
    asyncio.run(records.list_showcase(limit=0))
    assert seen["params"] == {"limit": 1}


def test_stats_passes_the_counts_through(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    counts = {"total": 3, "hot_dog": 2, "not_hot_dog": 1, "median_latency_ms": 3643}

    async def get_stats() -> dict[str, Any]:
        return counts

    monkeypatch.setattr(records, "get_stats", get_stats)
    res = client.get("/api/stats")
    assert res.status_code == 200
    assert res.json() == counts


def _patch_image(monkeypatch: pytest.MonkeyPatch, key: str | None, data: bytes | None | Exception) -> None:
    async def viewable_image_key(sha256: str) -> str | None:
        return key

    async def get_image(blob_key: str) -> bytes | None:
        if isinstance(data, Exception):
            raise data
        return data

    monkeypatch.setattr(records, "viewable_image_key", viewable_image_key)
    monkeypatch.setattr(storage, "get_image", get_image)


def test_image_is_served_as_a_jpeg_with_safe_headers(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    _patch_image(monkeypatch, f"images/{SHA}.jpg", b"\xff\xd8\xffjpeg-bytes")
    res = client.get(f"/api/images/{SHA}")
    assert res.status_code == 200
    assert res.content == b"\xff\xd8\xffjpeg-bytes"
    assert res.headers["content-type"] == "image/jpeg"
    assert res.headers["x-content-type-options"] == "nosniff"
    assert res.headers["cache-control"] == "private, max-age=300"


def test_image_is_404_when_unknown_or_withheld(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_image(monkeypatch, None, b"never read")  # no record, or a record marks the image sensitive
    res = client.get(f"/api/images/{SHA}")
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "NOT_FOUND"


def test_image_is_404_when_the_blob_is_gone(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_image(monkeypatch, f"images/{SHA}.jpg", None)
    assert client.get(f"/api/images/{SHA}").status_code == 404


def test_image_storage_failure_is_503(monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_image(monkeypatch, f"images/{SHA}.jpg", RuntimeError("blob down"))
    res = TestClient(app, raise_server_exceptions=False).get(f"/api/images/{SHA}")
    assert res.status_code == 503
    assert res.json()["error"]["code"] == "STORAGE_FAILED"


@pytest.mark.parametrize("bad", ["zz", SHA.upper(), SHA[:-1], SHA + "0"])
def test_a_malformed_hash_is_a_bad_request(client: TestClient, bad: str) -> None:
    res = client.get(f"/api/images/{bad}")
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "BAD_REQUEST"
