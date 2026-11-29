"""Test isolation: no local env files, no inherited environment, no network."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from hotdog_api import settings as settings_module
from main import app


@pytest.fixture(autouse=True)
def isolated_settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    monkeypatch.setattr(settings_module, "ENV_FILES", ())
    for name in settings_module.Settings.model_fields:
        monkeypatch.delenv(name.upper(), raising=False)
    settings_module.get_settings.cache_clear()
    yield
    settings_module.get_settings.cache_clear()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)
