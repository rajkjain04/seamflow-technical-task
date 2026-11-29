"""GET /api/images/{sha256}: serve a stored image from the private store through our own route."""

import logging
from typing import Annotated

from fastapi import APIRouter, Path, Response

from hotdog_api import records, storage
from hotdog_api.errors import ApiError, ErrorCode

router = APIRouter(prefix="/api", tags=["images"])
logger = logging.getLogger("hotdog.images")


@router.get("/images/{sha256}")
async def image(sha256: Annotated[str, Path(pattern=r"^[a-f0-9]{64}$")]) -> Response:
    key = await records.viewable_image_key(sha256)  # None when unknown, or when a record marks it sensitive
    if key is None:
        raise ApiError(ErrorCode.NOT_FOUND)
    try:
        data = await storage.get_image(key)
    except Exception as exc:
        logger.error("image read failed: %s", type(exc).__name__)
        raise ApiError(ErrorCode.STORAGE_FAILED) from exc
    if data is None:
        raise ApiError(ErrorCode.NOT_FOUND)
    return Response(
        data,
        media_type="image/jpeg",
        # Five minutes only, so an image that is later withheld stops being served.
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=300"},
    )
