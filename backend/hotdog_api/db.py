"""Database access. Connections are opened inside functions, never at import time."""

import logging
from typing import Literal

import psycopg

from hotdog_api.settings import get_settings

logger = logging.getLogger("hotdog.db")

DbStatus = Literal["ok", "error", "not_configured"]


def check_db() -> DbStatus:
    """Open a short-lived connection and run `select 1`.

    `DATABASE_URL` is a pooled (PgBouncer) Neon URL, so server-side prepared statements are disabled.
    """
    url = get_settings().database_url
    if url is None:
        return "not_configured"
    try:
        with psycopg.connect(url.get_secret_value(), connect_timeout=5, prepare_threshold=None) as conn:
            conn.execute("select 1").fetchone()
    except Exception as exc:  # report, never raise: the health check must always answer
        logger.warning("database check failed: %s", type(exc).__name__)  # class only, never the URL
        return "error"
    return "ok"
