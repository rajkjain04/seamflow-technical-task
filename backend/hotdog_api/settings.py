"""Environment settings. Read through `get_settings()` inside functions, never at import time."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent.parent

ENV_FILES: tuple[Path, ...] = (_BACKEND_DIR.parent / ".env.local", _BACKEND_DIR / ".env.local")


class Settings(BaseSettings):
    """Field names match the environment variable names, case-insensitively."""

    model_config = SettingsConfigDict(extra="ignore", env_ignore_empty=True, env_file_encoding="utf-8")

    anthropic_api_key: SecretStr | None = None
    classifier_model: str = "claude-opus-5-5"
    classifier_fallback_model: str = "claude-sonnet-5-5"
    classifier_effort: Literal["low", "medium", "high"] = "low"

    database_url: SecretStr | None = None
    database_url_unpooled: SecretStr | None = None

    blob_read_write_token: SecretStr | None = None

    ip_hash_salt: SecretStr | None = None
    rl_ip_10m: int = 30
    rl_ip_day: int = 100
    rl_global_day: int = 200

    vercel_git_commit_sha: str | None = None
    vercel_env: str | None = None
    vercel_url: str | None = None
    vercel_branch_url: str | None = None
    vercel_project_production_url: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings(_env_file=ENV_FILES or None)
