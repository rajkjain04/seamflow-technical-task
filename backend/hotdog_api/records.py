"""Reading and writing classification records. All SQL for classifications lives here."""

from dataclasses import dataclass
from typing import Any
from uuid import UUID

from psycopg.types.json import Jsonb

from hotdog_api.classify import ClassifyOk
from hotdog_api.db import connect
from hotdog_api.policy import Decision
from hotdog_api.schema import SCHEMA_VERSION
from hotdog_api.standard import CRITERIA, PROMPT_VERSION

_COLUMNS = (
    "id, verdict, subject, explanation, confidence, content_safety, consistent, result, image_sha256, "
    "image_key, image_bytes, image_width, image_height, thumb_b64, model, prompt_version, schema_version, "
    "policy_version, latency_ms, input_tokens, output_tokens, source, ip_hash"
)
_PLACEHOLDERS = ", ".join(f"%({name})s" for name in _COLUMNS.split(", "))
_INSERT = f"INSERT INTO classifications ({_COLUMNS}) VALUES ({_PLACEHOLDERS})"
# Columns that go to the client unchanged. Never ip_hash, never token counts.
_ANSWER = ("verdict", "subject", "explanation", "confidence", "content_safety")
_PROVENANCE = ("model", "prompt_version", "schema_version", "policy_version", "latency_ms", "source")


@dataclass(frozen=True)
class StoredImage:
    """The sanitised JPEG as stored: what `sanitize` and `storage` produced for this upload."""

    sha256: str
    key: str  # images/<sha256>.jpg
    size: int  # bytes
    width: int
    height: int
    thumb_b64: str


async def insert_classification(
    *, record_id: UUID, decision: Decision, result: ClassifyOk, image: StoredImage, source: str, ip_hash: str
) -> None:
    out = result.output
    row: dict[str, Any] = {"id": record_id, "source": source, "ip_hash": ip_hash}
    row |= {"result": Jsonb(out.model_dump()), "model": result.model, "latency_ms": result.latency_ms}
    row |= {"verdict": decision.verdict, "consistent": decision.consistent}
    row |= {"policy_version": decision.policy_version, "prompt_version": PROMPT_VERSION}
    row |= {"schema_version": SCHEMA_VERSION, "content_safety": out.content_safety}
    row |= {"subject": out.subject, "explanation": out.explanation, "confidence": out.confidence}
    row |= {"image_sha256": image.sha256, "image_key": image.key, "image_bytes": image.size}
    row |= {"image_width": image.width, "image_height": image.height, "thumb_b64": image.thumb_b64}
    row |= {"input_tokens": result.input_tokens, "output_tokens": result.output_tokens}
    async with connect() as conn:
        await conn.execute(_INSERT, row)


async def get_classification(record_id: UUID) -> dict[str, Any] | None:
    async with connect() as conn:
        cur = await conn.execute("SELECT * FROM classifications WHERE id = %s", (record_id,))
        return await cur.fetchone()


async def list_page(page: int, page_size: int) -> tuple[list[dict[str, Any]], int]:
    """One page of records, newest first, and the total number of records.

    `count(*) OVER ()` is evaluated before LIMIT and OFFSET, so the rows and the total come from one
    statement and one snapshot: they always agree. `id` breaks ties between records created in the same
    instant, so the order is total and no record is skipped or repeated across pages.
    """
    page_size = min(max(page_size, 1), 100)
    query = (
        "SELECT *, count(*) OVER () AS total_count FROM classifications "
        "ORDER BY created_at DESC, id DESC LIMIT %(limit)s OFFSET %(offset)s"
    )
    params = {"limit": page_size, "offset": (max(page, 1) - 1) * page_size}
    async with connect() as conn:
        rows = await (await conn.execute(query, params)).fetchall()
        if rows:
            return rows, rows[0]["total_count"]
        # Past the last page there is no row to carry the total, so count separately.
        row = await (await conn.execute("SELECT count(*) AS total FROM classifications")).fetchone()
        return [], row["total"] if row else 0


async def list_showcase(limit: int = 6) -> list[dict[str, Any]]:
    """The newest record for each curated sample image, newest first: what the landing page may show.

    `source = 'sample'` is set by the classify route only for the exact bytes of a sample file, so a
    visitor's upload can never appear here. An image is left out if any record of it is sensitive,
    because the image route withholds it then.
    """
    query = (
        "SELECT * FROM ("
        "  SELECT DISTINCT ON (c.image_sha256) c.* FROM classifications c"
        "  WHERE c.source = 'sample' AND c.content_safety = 'ok' AND c.consistent"
        "    AND NOT EXISTS ("
        "      SELECT 1 FROM classifications s"
        "      WHERE s.image_sha256 = c.image_sha256 AND s.content_safety = 'sensitive')"
        "  ORDER BY c.image_sha256, c.created_at DESC"
        ") latest ORDER BY created_at DESC LIMIT %(limit)s"
    )
    async with connect() as conn:
        cur = await conn.execute(query, {"limit": min(max(limit, 1), 12)})
        return await cur.fetchall()


async def viewable_image_key(sha256: str) -> str | None:
    """The blob key for an image; None when it is unknown or any record of it is sensitive."""
    query = (
        "SELECT min(image_key) AS key, bool_or(content_safety = 'sensitive') AS sensitive "
        "FROM classifications WHERE image_sha256 = %s"
    )
    async with connect() as conn:
        row = await (await conn.execute(query, (sha256,))).fetchone()
    return None if row is None or row["key"] is None or row["sensitive"] else row["key"]


async def get_stats() -> dict[str, Any]:
    """Live counts for the landing page (S4). `median_latency_ms` is None while the table is empty."""
    query = (
        "SELECT count(*) AS total, count(*) FILTER (WHERE verdict = 'hot_dog') AS hot_dog, "
        "count(*) FILTER (WHERE verdict = 'not_hot_dog') AS not_hot_dog, "
        "(percentile_cont(0.5) WITHIN GROUP (ORDER BY latency_ms))::int AS median_latency_ms "
        "FROM classifications"
    )
    async with connect() as conn:
        row = await (await conn.execute(query)).fetchone()
    return dict(row or {})


def to_dto(row: dict[str, Any]) -> dict[str, Any]:
    """The public shape of a record. No image and no thumbnail when the record is sensitive."""
    result, sha = row["result"], row["image_sha256"]
    sensitive = row["content_safety"] == "sensitive"
    size = {"width": row["image_width"], "height": row["image_height"]}
    image = {"sha256": sha, "url": f"/api/images/{sha}"} | size
    dto: dict[str, Any] = {"id": str(row["id"]), "created_at": row["created_at"].isoformat()}
    dto |= {key: row[key] for key in _ANSWER + _PROVENANCE}
    # jsonb does not keep key order, so the criteria are rebuilt in the order of the Standard.
    criteria = {name: result["criteria"][name] for name, _ in CRITERIA}
    dto |= {"description": result["description"], "criteria": criteria}
    dto |= {"image": None if sensitive else image, "thumb_b64": None if sensitive else row["thumb_b64"]}
    return dto
