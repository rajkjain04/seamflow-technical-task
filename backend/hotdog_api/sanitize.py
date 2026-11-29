"""Upload sanitising. What is stored and sent to the model is a fresh JPEG made here, never the upload."""

import base64
import hashlib
import io
from dataclasses import dataclass

from PIL import Image, ImageOps

from hotdog_api.errors import ApiError, ErrorCode

MAX_BYTES = 4 * 1024 * 1024
MAX_PIXELS = 40_000_000
MAX_EDGE, MIN_EDGE, THUMB_EDGE = 1280, 64, 96
_PNG = b"\x89PNG\r\n\x1a\n"


@dataclass(frozen=True)
class SanitizedImage:
    data: bytes
    sha256: str
    width: int
    height: int
    thumb_b64: str


def _supported(raw: bytes) -> bool:
    """Magic bytes only: SVG, GIF, HEIC, PDF and HTML never reach a decoder."""
    return raw[:3] == b"\xff\xd8\xff" or raw[:8] == _PNG or (raw[:4] == b"RIFF" and raw[8:12] == b"WEBP")


def _jpeg(img: Image.Image, quality: int) -> bytes:
    out = io.BytesIO()
    img.save(out, "JPEG", quality=quality, optimize=True)
    return out.getvalue()


def sanitize_image(raw: bytes) -> SanitizedImage:
    """CPU-bound: call it through `run_in_threadpool`. Raises `ApiError` with the code to return."""
    if len(raw) > MAX_BYTES:
        raise ApiError(ErrorCode.FILE_TOO_LARGE)
    if not _supported(raw):
        raise ApiError(ErrorCode.UNSUPPORTED_TYPE)
    try:
        with Image.open(io.BytesIO(raw)) as src:
            if src.width * src.height > MAX_PIXELS or min(src.size) < MIN_EDGE:
                raise ApiError(ErrorCode.IMAGE_UNREADABLE)
            img = ImageOps.exif_transpose(src)
            if img.mode in ("RGBA", "LA", "PA") or "transparency" in img.info:
                rgba = img.convert("RGBA")
                img = Image.new("RGB", rgba.size, (255, 255, 255))
                img.paste(rgba, mask=rgba.getchannel("A"))
            else:
                img = img.convert("RGB")
            img.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
            data = _jpeg(img, 85)
            thumb = _jpeg(ImageOps.fit(img, (THUMB_EDGE, THUMB_EDGE), Image.Resampling.LANCZOS), 70)
    except ApiError:
        raise
    except Exception as exc:
        raise ApiError(ErrorCode.IMAGE_UNREADABLE) from exc
    return SanitizedImage(
        data=data,
        sha256=hashlib.sha256(data).hexdigest(),
        width=img.width,
        height=img.height,
        thumb_b64=base64.b64encode(thumb).decode("ascii"),
    )
