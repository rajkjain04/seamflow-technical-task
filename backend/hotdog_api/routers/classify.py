"""POST /api/classify: upload an image, get a definitive verdict.

The numbered comments are the ten steps of the request flow: origin, IP limit, form, sanitise, budget,
store, model, policy, insert, respond.
"""

import json
import logging
import uuid
from urllib.parse import urlsplit

from fastapi import APIRouter, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from starlette.datastructures import UploadFile

from hotdog_api import db, rate_limit, records, samples, storage
from hotdog_api.classify import classify_image, model_error_code
from hotdog_api.errors import ApiError, ErrorCode
from hotdog_api.policy import evaluate
from hotdog_api.sanitize import MAX_BYTES, sanitize_image
from hotdog_api.settings import get_settings

router = APIRouter(prefix="/api", tags=["classify"])
logger = logging.getLogger("hotdog.classify")

SOURCES = {"upload", "sample", "smoke", "eval"}
_LOCAL_HOSTS = {"localhost", "127.0.0.1"}


def _same_origin(request: Request) -> bool:
    """Reject a browser request that another site started. Requests with no `Origin` header pass.

    Behind the Vercel rewrite and the local dev proxy the `Host` the backend sees is not always the public
    one, so the check accepts the forwarded host, the host, this deployment's own Vercel hostnames and
    localhost.
    """
    origin = request.headers.get("origin")
    if not origin:
        return True  # curl, smoke.sh, seed.sh and the eval send none
    parts = urlsplit(origin)
    netloc, hostname = parts.netloc.lower(), (parts.hostname or "").lower()
    if hostname in _LOCAL_HOSTS:
        return True
    settings = get_settings()
    forwarded = request.headers.get("x-forwarded-host") or ""
    candidates = [
        *forwarded.split(","),
        request.headers.get("host"),
        settings.vercel_url,
        settings.vercel_branch_url,
        settings.vercel_project_production_url,
    ]
    allowed = {c.strip().lower() for c in candidates if c and c.strip()}
    if netloc in allowed or hostname in allowed:
        return True
    logger.warning(
        json.dumps(
            {
                "at": "classify",
                "note": "origin rejected",
                "origin": origin[:200],
                "x_forwarded_host": forwarded[:200] or None,
                "host": request.headers.get("host"),
            }
        )
    )
    return False


def _fail(rid: str, code: ErrorCode, exc: Exception | None = None, detail: str | None = None) -> ApiError:
    """One structured log line per failure: no image, no IP, no key, no exception message."""
    detail = detail or (type(exc).__name__ if exc else None)
    logger.error(json.dumps({"at": "classify", "rid": rid, "code": code.value, "detail": detail}))
    return ApiError(code)


def _source(claimed: object, raw: bytes) -> str:
    """Where the image came from. The form field is a claim, not a fact.

    `sample` is kept only for the exact bytes of one of the six curated sample files, because the
    landing page shows records marked `sample`. Anything else that claims it is stored as `upload`.
    """
    source = claimed if isinstance(claimed, str) and claimed in SOURCES else "upload"
    if source == "sample" and not samples.is_sample(raw):
        return "upload"
    return source


def _content_length(request: Request) -> int:
    try:
        return int(request.headers.get("content-length") or 0)
    except ValueError:
        return 0


@router.post("/classify", status_code=201)
async def classify(request: Request) -> JSONResponse:
    # `request.form()` is called by hand, not through an `UploadFile` parameter: FastAPI would decode the
    # body before this function runs, and the rate limit has to come first.
    rid = uuid.uuid4().hex[:8]
    if not _same_origin(request):  # 1
        raise ApiError(ErrorCode.BAD_REQUEST)
    ip_key = rate_limit.client_key(request)

    async with db.connect() as conn:  # one connection for both limiter calls, closed before the slow steps
        await rate_limit.check_ip(conn, ip_key)  # 2

        if _content_length(request) > MAX_BYTES + 65_536:  # 3
            raise ApiError(ErrorCode.FILE_TOO_LARGE)
        form = await request.form(max_files=1, max_fields=4)
        upload = form.get("image")
        if not isinstance(upload, UploadFile):
            raise ApiError(ErrorCode.BAD_REQUEST)
        raw = await upload.read(MAX_BYTES + 1)
        source = _source(form.get("source"), raw)

        img = await run_in_threadpool(sanitize_image, raw)  # 3-4: raises the upload error codes itself

        await rate_limit.reserve(conn, ip_key)  # 5

    try:  # 6
        image_key = await storage.put_image(img.sha256, img.data)
    except Exception as exc:
        raise _fail(rid, ErrorCode.STORAGE_FAILED, exc) from exc

    result = await classify_image(img.data)  # 7: the same bytes that were stored
    if result.kind != "ok":
        attempts = "; ".join(f"{a.model}:{a.error}" for a in result.attempts)
        raise _fail(rid, model_error_code(result), detail=attempts or None)
    outcome = evaluate(result.output)  # 8: the verdict comes from the criteria, in code
    if not outcome.consistent:
        logger.warning(
            json.dumps({"at": "classify", "rid": rid, "note": "model verdict disagrees with criteria"})
        )

    record_id = uuid.uuid4()  # 9
    image = records.StoredImage(
        sha256=img.sha256,
        key=image_key,
        size=len(img.data),
        width=img.width,
        height=img.height,
        thumb_b64=img.thumb_b64,
    )
    try:
        await records.insert_classification(
            record_id=record_id, decision=outcome, result=result, image=image, source=source, ip_hash=ip_key
        )
    except Exception as exc:
        raise _fail(rid, ErrorCode.DB_WRITE_FAILED, exc) from exc

    logger.info(
        json.dumps(
            {
                "at": "classify",
                "rid": rid,
                "id": str(record_id),
                "verdict": outcome.verdict,
                "model": result.model,
                "latency_ms": result.latency_ms,
                "source": source,
            }
        )
    )
    result_url = f"/results/{record_id}"  # 10
    body = {"id": str(record_id), "verdict": outcome.verdict, "result_url": result_url}
    return JSONResponse(body, status_code=201, headers={"Location": result_url})
