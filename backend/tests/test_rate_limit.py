"""The limiter's decisions, with a fake connection that returns chosen counter rows. No database."""

import asyncio
from typing import Any

import pytest
from starlette.requests import Request

from hotdog_api import rate_limit
from hotdog_api import settings as settings_module
from hotdog_api.errors import ApiError, ErrorCode


class FakeCursor:
    def __init__(self, rows: list[dict[str, Any]]) -> None:
        self._rows = rows

    async def fetchall(self) -> list[dict[str, Any]]:
        return self._rows


class FakeConn:
    def __init__(self, hits: dict[str, int]) -> None:
        self.hits = hits
        self.statements: list[str] = []

    async def execute(self, query: str, params: tuple[Any, ...]) -> FakeCursor:
        self.statements.append(query.split()[0])
        return FakeCursor([{"bucket": f"{name}:key", "hits": count} for name, count in self.hits.items()])


def request_from(headers: dict[str, str]) -> Request:
    raw = [(k.lower().encode(), v.encode()) for k, v in headers.items()]
    return Request({"type": "http", "method": "POST", "path": "/api/classify", "headers": raw})


@pytest.fixture
def salt(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("IP_HASH_SALT", "test-salt")
    settings_module.get_settings.cache_clear()


def denied(coro: Any) -> ApiError:
    with pytest.raises(ApiError) as caught:
        asyncio.run(coro)
    assert int(caught.value.headers["Retry-After"]) >= 1
    return caught.value


def test_the_client_key_is_a_stable_keyed_hash_of_the_ip(salt: None) -> None:
    a = rate_limit.client_key(request_from({"x-real-ip": "203.0.113.7"}))
    assert a == rate_limit.client_key(request_from({"x-forwarded-for": "203.0.113.7, 10.0.0.1"}))
    assert a != rate_limit.client_key(request_from({"x-real-ip": "203.0.113.8"}))
    assert len(a) == 16 and "203" not in a
    assert rate_limit.client_key(request_from({})) == rate_limit.client_key(request_from({}))


def test_the_client_key_needs_the_salt() -> None:
    with pytest.raises(RuntimeError):
        rate_limit.client_key(request_from({"x-real-ip": "203.0.113.7"}))


def test_check_ip_only_reads_and_passes_under_the_limits(salt: None) -> None:
    conn = FakeConn({"ip10m": 29, "ipday": 99})
    asyncio.run(rate_limit.check_ip(conn, "key"))  # type: ignore[arg-type]
    assert conn.statements == ["SELECT"]


@pytest.mark.parametrize("hits", [{"ip10m": 30}, {"ipday": 100}])
def test_check_ip_denies_a_client_already_at_a_limit(salt: None, hits: dict[str, int]) -> None:
    error = denied(rate_limit.check_ip(FakeConn(hits), "key"))  # type: ignore[arg-type]
    assert error.code is ErrorCode.RATE_LIMITED


def test_reserve_counts_the_upload_and_passes_at_the_limits(salt: None) -> None:
    conn = FakeConn({"ip10m": 30, "ipday": 100, "global": 200})  # the counts after this upload
    asyncio.run(rate_limit.reserve(conn, "key"))  # type: ignore[arg-type]
    assert conn.statements == ["INSERT"]


@pytest.mark.parametrize(
    ("hits", "code"),
    [
        ({"ip10m": 1, "ipday": 1, "global": 201}, ErrorCode.DEMO_QUOTA_REACHED),
        ({"ip10m": 31, "ipday": 31, "global": 31}, ErrorCode.RATE_LIMITED),
        ({"ip10m": 1, "ipday": 101, "global": 101}, ErrorCode.RATE_LIMITED),
    ],
)
def test_reserve_denies_over_a_limit(salt: None, hits: dict[str, int], code: ErrorCode) -> None:
    assert denied(rate_limit.reserve(FakeConn(hits), "key")).code is code  # type: ignore[arg-type]


def test_the_limits_come_from_settings(salt: None, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("RL_GLOBAL_DAY", "5")
    settings_module.get_settings.cache_clear()
    error = denied(rate_limit.reserve(FakeConn({"ip10m": 1, "ipday": 1, "global": 6}), "key"))  # type: ignore[arg-type]
    assert error.code is ErrorCode.DEMO_QUOTA_REACHED
