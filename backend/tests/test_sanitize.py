import base64
import hashlib
import io

import pytest
from PIL import Image

from hotdog_api.errors import ApiError, ErrorCode
from hotdog_api.sanitize import MAX_BYTES, MAX_EDGE, THUMB_EDGE, sanitize_image
from tests.helpers import jpeg_bytes, png_bytes


def _code(raw: bytes) -> ErrorCode:
    with pytest.raises(ApiError) as caught:
        sanitize_image(raw)
    return caught.value.code


def test_a_jpeg_comes_back_as_a_fresh_jpeg_with_its_hash_and_thumbnail() -> None:
    out = sanitize_image(jpeg_bytes((800, 600)))
    assert out.data[:3] == b"\xff\xd8\xff"
    assert (out.width, out.height) == (800, 600)
    assert out.sha256 == hashlib.sha256(out.data).hexdigest()
    with Image.open(io.BytesIO(base64.b64decode(out.thumb_b64))) as thumb:
        assert thumb.format == "JPEG"
        assert thumb.size == (THUMB_EDGE, THUMB_EDGE)


def test_a_large_image_is_shrunk_to_the_longest_edge() -> None:
    out = sanitize_image(jpeg_bytes((3000, 2000)))
    assert (out.width, out.height) == (MAX_EDGE, 853)


def test_metadata_is_dropped_and_the_orientation_is_applied() -> None:
    src = io.BytesIO()
    exif = Image.Exif()
    exif[0x0112] = 6  # orientation: rotate 90 degrees clockwise to display
    exif[0x010F] = "CameraMaker"
    Image.new("RGB", (400, 300), (30, 30, 200)).save(src, "JPEG", exif=exif)
    out = sanitize_image(src.getvalue())
    assert (out.width, out.height) == (300, 400)
    with Image.open(io.BytesIO(out.data)) as result:
        assert len(result.getexif()) == 0
        assert "icc_profile" not in result.info


def test_a_transparent_png_is_flattened_on_white() -> None:
    out = sanitize_image(png_bytes((800, 600), "RGBA"))  # fully transparent
    with Image.open(io.BytesIO(out.data)) as result:
        assert result.mode == "RGB"
        r, g, b = result.getpixel((5, 5))
        assert min(r, g, b) >= 250


def test_a_webp_is_accepted() -> None:
    src = io.BytesIO()
    Image.new("RGB", (640, 480), (5, 5, 5)).save(src, "WEBP")
    assert (sanitize_image(src.getvalue()).width, sanitize_image(src.getvalue()).height) == (640, 480)


def test_a_text_file_renamed_jpg_is_an_unsupported_type() -> None:
    assert _code(b"this is not an image at all\n") is ErrorCode.UNSUPPORTED_TYPE


def test_a_gif_is_an_unsupported_type() -> None:
    src = io.BytesIO()
    Image.new("P", (200, 200)).save(src, "GIF")
    assert _code(src.getvalue()) is ErrorCode.UNSUPPORTED_TYPE


def test_a_tiny_image_is_unreadable() -> None:
    assert _code(jpeg_bytes((20, 20))) is ErrorCode.IMAGE_UNREADABLE


def test_a_truncated_jpeg_is_unreadable() -> None:
    assert _code(jpeg_bytes((800, 600))[:400]) is ErrorCode.IMAGE_UNREADABLE


def test_an_oversize_upload_is_too_large() -> None:
    assert _code(b"\xff\xd8\xff" + b"0" * MAX_BYTES) is ErrorCode.FILE_TOO_LARGE
