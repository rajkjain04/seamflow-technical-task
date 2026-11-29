import pytest
from fastapi.testclient import TestClient

from hotdog_api import db


def test_health_reports_database_not_configured(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 503
    assert res.json() == {
        "ok": False,
        "db": "not_configured",
        "commit": None,
        "service": "backend",
        "env": None,
    }


def test_health_ok_when_database_answers(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(db, "check_db", lambda: "ok")
    monkeypatch.setenv("VERCEL_GIT_COMMIT_SHA", "abc1234")
    monkeypatch.setenv("VERCEL_ENV", "production")
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {
        "ok": True,
        "db": "ok",
        "commit": "abc1234",
        "service": "backend",
        "env": "production",
    }
    assert res.headers["cache-control"] == "no-store"


def test_unknown_api_path_returns_the_error_envelope(client: TestClient) -> None:
    res = client.get("/api/nope")
    assert res.status_code == 404
    assert res.json() == {"error": {"code": "NOT_FOUND", "message": "Not found.", "retryable": False}}


def test_wrong_method_returns_the_error_envelope(client: TestClient) -> None:
    res = client.post("/api/health")
    assert res.status_code == 405
    assert res.json()["error"]["code"] == "BAD_REQUEST"
