"""One error envelope for every failure: `{"error": {"code", "message", "retryable"}}`.

No handler ever returns a stack trace or an exception message to the client.
"""

import logging
from enum import StrEnum
from typing import NamedTuple

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("hotdog.errors")


class ErrorCode(StrEnum):
    BAD_REQUEST = "BAD_REQUEST"
    UNSUPPORTED_TYPE = "UNSUPPORTED_TYPE"
    FILE_TOO_LARGE = "FILE_TOO_LARGE"
    IMAGE_UNREADABLE = "IMAGE_UNREADABLE"
    RATE_LIMITED = "RATE_LIMITED"
    DEMO_QUOTA_REACHED = "DEMO_QUOTA_REACHED"
    MODEL_REFUSED = "MODEL_REFUSED"
    MODEL_TIMEOUT = "MODEL_TIMEOUT"
    MODEL_UNAVAILABLE = "MODEL_UNAVAILABLE"
    STORAGE_FAILED = "STORAGE_FAILED"
    DB_WRITE_FAILED = "DB_WRITE_FAILED"
    INTERNAL = "INTERNAL"
    NOT_FOUND = "NOT_FOUND"  # not in the classify contract: unknown paths and missing records


class ErrorSpec(NamedTuple):
    status: int
    retryable: bool
    message: str


ERRORS: dict[ErrorCode, ErrorSpec] = {
    ErrorCode.BAD_REQUEST: ErrorSpec(400, False, "The request could not be understood."),
    ErrorCode.UNSUPPORTED_TYPE: ErrorSpec(
        415, False, "Unsupported file type. Upload a JPEG, PNG or WebP image."
    ),
    ErrorCode.FILE_TOO_LARGE: ErrorSpec(413, False, "The image is too large. The limit is 4 MB."),
    ErrorCode.IMAGE_UNREADABLE: ErrorSpec(422, False, "The image could not be read. Try another file."),
    ErrorCode.RATE_LIMITED: ErrorSpec(429, True, "Too many requests. Wait a moment and try again."),
    ErrorCode.DEMO_QUOTA_REACHED: ErrorSpec(
        429, False, "Today's demo quota has been reached. Try again tomorrow."
    ),
    ErrorCode.MODEL_REFUSED: ErrorSpec(422, False, "This image could not be assessed. Try another."),
    ErrorCode.MODEL_TIMEOUT: ErrorSpec(504, True, "The classifier took too long. Try again."),
    ErrorCode.MODEL_UNAVAILABLE: ErrorSpec(502, True, "The classifier is unavailable. Try again shortly."),
    ErrorCode.STORAGE_FAILED: ErrorSpec(503, True, "The image could not be stored. Try again."),
    ErrorCode.DB_WRITE_FAILED: ErrorSpec(503, True, "The result could not be saved. Try again."),
    ErrorCode.INTERNAL: ErrorSpec(500, True, "Something went wrong. Try again."),
    ErrorCode.NOT_FOUND: ErrorSpec(404, False, "Not found."),
}


class ApiError(Exception):
    """Raise from any route or service to return the envelope for `code`."""

    def __init__(
        self, code: ErrorCode, message: str | None = None, headers: dict[str, str] | None = None
    ) -> None:
        super().__init__(code.value)
        self.code = code
        self.message = message
        self.headers = headers


def error_response(
    code: ErrorCode,
    *,
    message: str | None = None,
    status: int | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    spec = ERRORS[code]
    body = {"error": {"code": code.value, "message": message or spec.message, "retryable": spec.retryable}}
    return JSONResponse(body, status_code=status or spec.status, headers=headers)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def _api_error(_: Request, exc: ApiError) -> JSONResponse:
        return error_response(exc.code, message=exc.message, headers=exc.headers)

    @app.exception_handler(RequestValidationError)
    async def _validation_error(_: Request, __: RequestValidationError) -> JSONResponse:
        return error_response(ErrorCode.BAD_REQUEST)

    @app.exception_handler(StarletteHTTPException)
    async def _http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        # Raised by the router itself: unknown path (404), wrong method (405) and the like.
        if exc.status_code == 404:
            return error_response(ErrorCode.NOT_FOUND)
        if exc.status_code < 500:
            return error_response(ErrorCode.BAD_REQUEST, status=exc.status_code, headers=exc.headers)
        return error_response(ErrorCode.INTERNAL, status=exc.status_code)

    @app.exception_handler(Exception)
    async def _unhandled(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled %s on %s %s", type(exc).__name__, request.method, request.url.path)
        return error_response(ErrorCode.INTERNAL)
