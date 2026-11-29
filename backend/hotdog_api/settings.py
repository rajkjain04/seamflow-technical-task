"""Environment settings. Read through `get_settings()` inside functions, never at import time.

Every field is optional or defaulted, so the app imports and builds with no environment at all.
Real environment variables win over the local files; on Vercel the files do not exist.
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent.parent

# Local development only. Later files take priority: backend/.env.local overrides the repo-root file.
ENV_FILES: tuple[Path, ...] = (_BACKEND_DIR.parent / ".env.local", _BACKEND_DIR / ".env.local")


class Settings(BaseSettings):
    """Field names match the environment variable names, case-insensitively."""

    model_config = SettingsConfigDict(extra="ignore", env_ignore_empty=True, env_file_encoding="utf-8")

    # Model
    anthropic_api_key: SecretStr | None = None
    classifier_model: str = "claude-opus-5-5"
    classifier_fallback_model: str = "claude-sonnet-5-5"
    classifier_effort: Literal["low", "medium", "high"] = "low"

    # Database (Neon Postgres): pooled URL at runtime, unpooled for schema changes
    database_url: SecretStr | None = None
    database_url_unpooled: SecretStr | None = None

    # Image storage (private Vercel Blob store)
    blob_read_write_token: SecretStr | None = None

    # Abuse control
    ip_hash_salt: SecretStr | None = None
    rl_ip_10m: int = 30
    rl_ip_day: int = 100
    rl_global_day: int = 200

    # Set by Vercel
    vercel_git_commit_sha: str | None = None
    vercel_env: str | None = None
    # Hostnames without a scheme; the classify route's same-origin check accepts them.
    vercel_url: str | None = None
    vercel_branch_url: str | None = None
    vercel_project_production_url: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings(_env_file=ENV_FILES or None)
