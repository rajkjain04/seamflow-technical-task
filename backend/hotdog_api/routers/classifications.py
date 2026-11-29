"""Read side: one record, the audit log page, the landing-page showcase and the counts."""

import uuid
from typing import Annotated, Any

from fastapi import APIRouter, Query, Response

from hotdog_api import records
from hotdog_api.errors import ApiError, ErrorCode

router = APIRouter(prefix="/api", tags=["classifications"])


@router.get("/classifications/{record_id}")
async def get_one(record_id: uuid.UUID) -> dict[str, Any]:  # a malformed id is a 400 BAD_REQUEST
    row = await records.get_classification(record_id)
    if row is None:
        raise ApiError(ErrorCode.NOT_FOUND)
    return records.to_dto(row)


MAX_PAGE = 100_000  # keeps OFFSET far inside bigint; a page past the last one is simply empty


@router.get("/classifications")
async def list_many(
    page: Annotated[int, Query(ge=1, le=MAX_PAGE)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 25,
) -> dict[str, Any]:
    """Numbered pages, newest first. `total_pages` is 0 when there are no records."""
    rows, total = await records.list_page(page=page, page_size=page_size)
    return {
        "items": [records.to_dto(row) for row in rows],
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": -(-total // page_size),  # ceiling division
    }


@router.get("/showcase")
async def showcase(response: Response, limit: Annotated[int, Query(ge=1, le=12)] = 6) -> dict[str, Any]:
    """Real results for the landing page: the newest record of each curated sample image.

    Its own path, not under `/classifications/`, so it can never be read as a record id. The same
    answer suits every visitor, so it may be cached for a minute.
    """
    rows = await records.list_showcase(limit=limit)
    response.headers["Cache-Control"] = "public, max-age=60"
    return {"items": [records.to_dto(row) for row in rows]}


@router.get("/stats")
async def stats() -> dict[str, Any]:
    return await records.get_stats()  # median_latency_ms is null until there is a record
