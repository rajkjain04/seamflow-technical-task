"""Fixed-window counters in Postgres (`rate_limits`). Both calls raise `ApiError` when over a limit.

`check_ip` only reads, so a rejected or malformed upload never uses up a visitor's allowance. `reserve` counts
an accepted upload against both IP windows and the global daily budget in one round trip.
"""

import hashlib
import hmac
import math
import time
from datetime import UTC, datetime

from fastapi import Request
from psycopg import AsyncConnection
from psycopg.rows import DictRow

from hotdog_api.errors import ApiError, ErrorCode
from hotdog_api.settings import get_settings

MIN10, DAY = 600, 86_400


def client_key(request: Request) -> str:
    """The caller's IP as a keyed hash. The raw address is never stored or logged."""
    salt = get_settings().ip_hash_salt
    if salt is None:
        raise RuntimeError("IP_HASH_SALT is not set")  # fail closed: no limiter, no classification
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    ip = request.headers.get("x-real-ip") or forwarded or "local"  # Vercel sets both headers itself
    return hmac.new(salt.get_secret_value().encode(), ip.encode(), hashlib.sha256).hexdigest()[:16]


def _window(seconds: int) -> tuple[datetime, int]:
    """Start of the current window, and the seconds until it ends (the Retry-After value)."""
    now = time.time()
    start = int(now // seconds) * seconds
    return datetime.fromtimestamp(start, UTC), max(1, math.ceil(start + seconds - now))


def _denied(code: ErrorCode, retry_after: int) -> ApiError:
    return ApiError(code, headers={"Retry-After": str(retry_after)})


async def check_ip(conn: AsyncConnection[DictRow], key: str) -> None:
    """Step 2, read-only: stop a client that is already over its limit before the body is decoded."""
    settings = get_settings()
    (w10, retry10), (wday, retry_day) = _window(MIN10), _window(DAY)
    cur = await conn.execute(
        "SELECT bucket, hits FROM rate_limits "
        "WHERE (bucket = %s AND window_start = %s) OR (bucket = %s AND window_start = %s)",
        (f"ip10m:{key}", w10, f"ipday:{key}", wday),
    )
    hits = {row["bucket"].split(":")[0]: row["hits"] for row in await cur.fetchall()}
    if hits.get("ip10m", 0) >= settings.rl_ip_10m:
        raise _denied(ErrorCode.RATE_LIMITED, retry10)
    if hits.get("ipday", 0) >= settings.rl_ip_day:
        raise _denied(ErrorCode.RATE_LIMITED, retry_day)


async def reserve(conn: AsyncConnection[DictRow], key: str) -> None:
    """Step 5: call only after the upload passed validation. The unit is kept even if the model call fails."""
    settings = get_settings()
    (w10, retry10), (wday, retry_day) = _window(MIN10), _window(DAY)
    cur = await conn.execute(
        "INSERT INTO rate_limits AS rl (bucket, window_start, hits) "
        "VALUES (%s, %s, 1), (%s, %s, 1), ('global', %s, 1) "
        "ON CONFLICT (bucket, window_start) DO UPDATE SET hits = rl.hits + 1 "
        "RETURNING bucket, hits",
        (f"ip10m:{key}", w10, f"ipday:{key}", wday, wday),
    )
    hits = {row["bucket"].split(":")[0]: row["hits"] for row in await cur.fetchall()}
    if hits.get("global", 0) > settings.rl_global_day:
        raise _denied(ErrorCode.DEMO_QUOTA_REACHED, retry_day)
    if hits.get("ip10m", 0) > settings.rl_ip_10m:
        raise _denied(ErrorCode.RATE_LIMITED, retry10)
    if hits.get("ipday", 0) > settings.rl_ip_day:
        raise _denied(ErrorCode.RATE_LIMITED, retry_day)
