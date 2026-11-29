"""Database access. Connections are opened inside functions, never at import time."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Literal

import psycopg
from psycopg import AsyncConnection
from psycopg.rows import DictRow, dict_row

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


@asynccontextmanager
async def connect() -> AsyncIterator[AsyncConnection[DictRow]]:
    """One short-lived connection per use; rows come back as dicts.

    Autocommit, so each statement is its own transaction: nothing is held open on the pooled (PgBouncer)
    URL between statements. Never keep a connection open across the model call.
    """
    url = get_settings().database_url
    if url is None:
        raise RuntimeError("DATABASE_URL is not set")
    conn = await AsyncConnection.connect(
        url.get_secret_value(),
        autocommit=True,
        connect_timeout=5,
        prepare_threshold=None,
        row_factory=dict_row,
    )
    try:
        yield conn
    finally:
        await conn.close()
