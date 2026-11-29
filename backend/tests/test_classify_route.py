"""POST /api/classify with the database, storage and model replaced by fakes. No network."""

import hashlib
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import pytest
from fastapi.testclient import TestClient

from hotdog_api import db, rate_limit, records, samples, storage
from hotdog_api import settings as settings_module
from hotdog_api.classify import Attempt, ClassifyFailed, ClassifyOk, ClassifyRefused
from hotdog_api.errors import ApiError, ErrorCode
from hotdog_api.routers import classify as classify_router
from hotdog_api.sanitize import sanitize_image
from main import app
from tests.helpers import classification, jpeg_bytes, noisy_jpeg_bytes

JPEG = jpeg_bytes((800, 600))
SAMPLES_DIR = Path(__file__).resolve().parents[2] / "frontend" / "public" / "samples"


def ok_result(**overrides: Any) -> ClassifyOk:
    return ClassifyOk(
        output=classification(**overrides),
        model="claude-opus-5-5",
        input_tokens=2977,
        output_tokens=314,
        latency_ms=4100,
        attempts=[Attempt("claude-opus-5-5", True, 4100)],
    )


@pytest.fixture
def fakes(monkeypatch: pytest.MonkeyPatch) -> SimpleNamespace:
    """Every external step is a fake that records its call. Tests change `state` to make a step fail."""
    state = SimpleNamespace(
        calls=[],
        inserted=None,
        model_result=ok_result(),
        check_error=None,
        reserve_error=None,
        storage_error=None,
        insert_error=None,
    )
    monkeypatch.setenv("IP_HASH_SALT", "test-salt")
    settings_module.get_settings.cache_clear()

    @asynccontextmanager
    async def connect() -> AsyncIterator[object]:
        yield object()

    async def check_ip(conn: object, key: str) -> None:
        state.calls.append("check_ip")
        if state.check_error:
            raise state.check_error

    async def reserve(conn: object, key: str) -> None:
        state.calls.append("reserve")
        if state.reserve_error:
            raise state.reserve_error

    async def put_image(sha256: str, data: bytes) -> str:
        state.calls.append("put_image")
        if state.storage_error:
            raise state.storage_error
        return storage.key_for(sha256)

    async def classify_image(jpeg: bytes) -> Any:
        state.calls.append("classify_image")
        state.model_saw = jpeg
        return state.model_result

    async def insert_classification(**kwargs: Any) -> None:
        state.calls.append("insert")
        if state.insert_error:
            raise state.insert_error
        state.inserted = kwargs

    monkeypatch.setattr(db, "connect", connect)
    monkeypatch.setattr(rate_limit, "check_ip", check_ip)
    monkeypatch.setattr(rate_limit, "reserve", reserve)
    monkeypatch.setattr(storage, "put_image", put_image)
    monkeypatch.setattr(classify_router, "classify_image", classify_image)
    monkeypatch.setattr(records, "insert_classification", insert_classification)
    return state


def post(client: TestClient, image: bytes = JPEG, **kwargs: Any) -> Any:
    return client.post("/api/classify", files={"image": ("photo.jpg", image, "image/jpeg")}, **kwargs)


def error_code(res: Any) -> str:
    body = res.json()
    assert set(body) == {"error"}
    assert set(body["error"]) == {"code", "message", "retryable"}
    return body["error"]["code"]


def test_happy_path_returns_201_with_the_contract_shape(client: TestClient, fakes: SimpleNamespace) -> None:
    res = post(client)
    assert res.status_code == 201
    body = res.json()
    assert set(body) == {"id", "verdict", "result_url"}
    assert body["verdict"] == "hot_dog"
    assert body["result_url"] == f"/results/{body['id']}"
    assert res.headers["location"] == body["result_url"]
    assert fakes.calls == ["check_ip", "reserve", "put_image", "classify_image", "insert"]

    sanitised = sanitize_image(JPEG)
    saved = fakes.inserted
    assert str(saved["record_id"]) == body["id"]
    assert saved["decision"].verdict == "hot_dog"
    assert saved["source"] == "upload"
    assert len(saved["ip_hash"]) == 16
    assert saved["image"].sha256 == sanitised.sha256 == hashlib.sha256(fakes.model_saw).hexdigest()
    assert saved["image"].key == f"images/{sanitised.sha256}.jpg"
    assert (saved["image"].width, saved["image"].height, saved["image"].size) == (
        800,
        600,
        len(sanitised.data),
    )


def test_not_a_hot_dog_is_a_201_too(client: TestClient, fakes: SimpleNamespace) -> None:
    fakes.model_result = ok_result(sausage=False)
    res = post(client)
    assert res.status_code == 201
    assert res.json()["verdict"] == "not_hot_dog"


def test_the_verdict_comes_from_the_criteria_not_the_models_own_flag(
    client: TestClient, fakes: SimpleNamespace
) -> None:
    fakes.model_result = ok_result(split_bun=False, is_hot_dog=True)
    res = post(client)
    assert res.json()["verdict"] == "not_hot_dog"
    assert fakes.inserted["decision"].consistent is False


def test_source_is_kept_when_known_and_defaults_to_upload(client: TestClient, fakes: SimpleNamespace) -> None:
    for known in ("upload", "smoke", "eval"):
        post(client, data={"source": known})
        assert fakes.inserted["source"] == known
    post(client, data={"source": "anything-else"})
    assert fakes.inserted["source"] == "upload"
    post(client)
    assert fakes.inserted["source"] == "upload"


def test_claiming_sample_is_not_enough(client: TestClient, fakes: SimpleNamespace) -> None:
    """The landing page shows `sample` records, so the mark is never taken from the client."""
    res = post(client, data={"source": "sample"})  # an ordinary image that says it is a sample
    assert res.status_code == 201
    assert fakes.inserted["source"] == "upload"


def test_sample_is_kept_for_the_exact_bytes_of_an_allowlisted_image(
    client: TestClient, fakes: SimpleNamespace, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(samples, "SAMPLE_SHA256", frozenset({hashlib.sha256(JPEG).hexdigest()}))
    post(client, JPEG, data={"source": "sample"})
    assert fakes.inserted["source"] == "sample"
    # The allowlist is on the bytes as received, so a re-encoded or altered copy does not count.
    post(client, JPEG + b"\x00", data={"source": "sample"})
    assert fakes.inserted["source"] == "upload"
    # And it never upgrades a request that did not ask: an allowlisted image sent as an upload stays one.
    post(client, JPEG)
    assert fakes.inserted["source"] == "upload"


@pytest.mark.skipif(not SAMPLES_DIR.is_dir(), reason="frontend/public/samples is not in this checkout")
def test_a_real_sample_file_keeps_sample(client: TestClient, fakes: SimpleNamespace) -> None:
    raw = (SAMPLES_DIR / "shoe.jpg").read_bytes()
    assert post(client, raw, data={"source": "sample"}).status_code == 201
    assert fakes.inserted["source"] == "sample"


def test_an_upload_over_one_megabyte_is_accepted(client: TestClient, fakes: SimpleNamespace) -> None:
    big = noisy_jpeg_bytes()
    assert 1_000_000 < len(big) < 4 * 1024 * 1024
    assert post(client, big).status_code == 201


@pytest.mark.parametrize(
    ("payload", "status", "code"),
    [
        (b"this is not an image at all\n", 415, "UNSUPPORTED_TYPE"),
        (jpeg_bytes((20, 20)), 422, "IMAGE_UNREADABLE"),
        (JPEG[:400], 422, "IMAGE_UNREADABLE"),
        (b"\xff\xd8\xff" + b"0" * (5 * 1024 * 1024), 413, "FILE_TOO_LARGE"),
    ],
)
def test_upload_errors_stop_before_the_budget_storage_and_model(
    client: TestClient, fakes: SimpleNamespace, payload: bytes, status: int, code: str
) -> None:
    res = post(client, payload)
    assert res.status_code == status
    assert error_code(res) == code
    assert fakes.calls == ["check_ip"]


def test_a_request_without_an_image_field_is_a_bad_request(
    client: TestClient, fakes: SimpleNamespace
) -> None:
    res = client.post("/api/classify", data={"source": "upload"})
    assert res.status_code == 400
    assert error_code(res) == "BAD_REQUEST"
    res = client.post("/api/classify", json={"image": "nope"})
    assert res.status_code == 400
    assert fakes.calls == ["check_ip", "check_ip"]


def test_a_rate_limited_client_is_stopped_before_the_body_is_read(
    client: TestClient, fakes: SimpleNamespace
) -> None:
    fakes.check_error = ApiError(ErrorCode.RATE_LIMITED, headers={"Retry-After": "120"})
    res = post(client)
    assert res.status_code == 429
    assert error_code(res) == "RATE_LIMITED"
    assert res.headers["retry-after"] == "120"
    assert fakes.calls == ["check_ip"]


def test_the_daily_quota_stops_the_request_before_storage(client: TestClient, fakes: SimpleNamespace) -> None:
    fakes.reserve_error = ApiError(ErrorCode.DEMO_QUOTA_REACHED, headers={"Retry-After": "3600"})
    res = post(client)
    assert res.status_code == 429
    assert error_code(res) == "DEMO_QUOTA_REACHED"
    assert fakes.calls == ["check_ip", "reserve"]


def test_a_storage_failure_is_503_and_the_model_is_not_called(
    client: TestClient, fakes: SimpleNamespace
) -> None:
    fakes.storage_error = RuntimeError("blob down")
    res = post(client)
    assert res.status_code == 503
    assert error_code(res) == "STORAGE_FAILED"
    assert "classify_image" not in fakes.calls


@pytest.mark.parametrize(
    ("result", "status", "code"),
    [
        (ClassifyRefused([Attempt("claude-opus-5-5", False, 900, "refusal")]), 422, "MODEL_REFUSED"),
        (
            ClassifyFailed("timeout", [Attempt("claude-sonnet-5-5", False, 20000, "timeout")]),
            504,
            "MODEL_TIMEOUT",
        ),
        (
            ClassifyFailed("unavailable", [Attempt("claude-opus-5-5", False, 80, "http_401")]),
            502,
            "MODEL_UNAVAILABLE",
        ),
    ],
)
def test_model_failures_are_errors_never_verdicts_and_store_no_row(
    client: TestClient, fakes: SimpleNamespace, result: Any, status: int, code: str
) -> None:
    fakes.model_result = result
    res = post(client)
    assert res.status_code == status
    assert error_code(res) == code
    assert "verdict" not in res.json()
    assert "insert" not in fakes.calls


def test_a_database_failure_on_insert_is_503(client: TestClient, fakes: SimpleNamespace) -> None:
    fakes.insert_error = RuntimeError("db down")
    res = post(client)
    assert res.status_code == 503
    assert error_code(res) == "DB_WRITE_FAILED"


def test_a_missing_salt_fails_closed(fakes: SimpleNamespace, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("IP_HASH_SALT")
    settings_module.get_settings.cache_clear()
    res = post(TestClient(app, raise_server_exceptions=False))
    assert res.status_code == 500
    assert error_code(res) == "INTERNAL"
    assert fakes.calls == []


@pytest.mark.parametrize(
    "headers",
    [
        {},  # curl and the scripts send no Origin
        {"Origin": "http://testserver"},  # same host as the request
        {"Origin": "http://localhost:3000"},  # the Next.js dev proxy
        {"Origin": "http://127.0.0.1:3000"},
        {"Origin": "https://hot-dog-audit.vercel.app", "X-Forwarded-Host": "hot-dog-audit.vercel.app"},
    ],
)
def test_same_origin_requests_are_accepted(
    client: TestClient, fakes: SimpleNamespace, headers: dict[str, str]
) -> None:
    assert post(client, headers=headers).status_code == 201


@pytest.mark.parametrize("name", ["VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL"])
def test_the_deployments_own_hostnames_are_accepted(
    client: TestClient, fakes: SimpleNamespace, monkeypatch: pytest.MonkeyPatch, name: str
) -> None:
    monkeypatch.setenv(name, "hot-dog-audit.vercel.app")
    settings_module.get_settings.cache_clear()
    assert post(client, headers={"Origin": "https://hot-dog-audit.vercel.app"}).status_code == 201


@pytest.mark.parametrize(
    "origin", ["https://evil.example", "null", "https://hot-dog-audit.vercel.app.evil.example"]
)
def test_a_foreign_origin_is_rejected_before_anything_else(
    client: TestClient, fakes: SimpleNamespace, origin: str
) -> None:
    res = post(client, headers={"Origin": origin})
    assert res.status_code == 400
    assert error_code(res) == "BAD_REQUEST"
    assert fakes.calls == []
