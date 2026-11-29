"""Image storage: the project's private Vercel Blob store. The database keeps the key, never a URL."""

import os

from vercel import blob

from hotdog_api.settings import get_settings


def key_for(sha256: str) -> str:
    return f"images/{sha256}.jpg"


def _export_token() -> None:
    """The SDK reads `os.environ` itself and takes no token argument."""
    token = get_settings().blob_read_write_token
    if token is not None:
        os.environ.setdefault("BLOB_READ_WRITE_TOKEN", token.get_secret_value())


async def put_image(sha256: str, data: bytes) -> str:
    """Store the sanitised JPEG and return its key. Raises `blob.BlobError` on a storage failure."""
    _export_token()
    key = key_for(sha256)
    try:
        await blob.head_blob(key)
    except blob.BlobNotFoundError:
        await blob.put_blob(key, data, access="private", content_type="image/jpeg", allow_overwrite=True)
    return key


async def get_image(key: str) -> bytes | None:
    _export_token()
    try:
        return (await blob.get_blob(key, access="private")).body
    except blob.BlobNotFoundError:
        return None
