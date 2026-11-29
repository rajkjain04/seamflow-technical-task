from hotdog_api.errors import ERRORS, ErrorCode
from hotdog_api.settings import get_settings


def test_settings_load_with_an_empty_environment() -> None:
    s = get_settings()
    assert s.anthropic_api_key is None
    assert s.database_url is None
    assert s.blob_read_write_token is None
    assert s.ip_hash_salt is None
    assert (s.classifier_model, s.classifier_fallback_model, s.classifier_effort) == (
        "claude-opus-5-5",
        "claude-sonnet-5-5",
        "low",
    )
    assert (s.rl_ip_10m, s.rl_ip_day, s.rl_global_day) == (30, 100, 200)


def test_secrets_are_masked_when_printed(monkeypatch) -> None:
    monkeypatch.setenv("ANTHROPIC_API_KEY", "not-a-real-key")
    get_settings.cache_clear()
    assert "not-a-real-key" not in repr(get_settings())


def test_every_error_code_has_a_status_and_message() -> None:
    assert set(ERRORS) == set(ErrorCode)
