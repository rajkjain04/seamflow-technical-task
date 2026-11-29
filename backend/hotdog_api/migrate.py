"""Apply backend/sql/*.sql in name order. Run from backend/: `uv run python -m hotdog_api.migrate`."""

from pathlib import Path

import psycopg

from hotdog_api.settings import get_settings

SQL_DIR = Path(__file__).resolve().parent.parent / "sql"


def main() -> None:
    settings = get_settings()
    url = settings.database_url_unpooled or settings.database_url  # schema changes use the direct connection
    if url is None:
        raise SystemExit("DATABASE_URL_UNPOOLED is not set")
    with psycopg.connect(url.get_secret_value(), connect_timeout=10) as conn:  # commits on a clean exit
        for path in sorted(SQL_DIR.glob("*.sql")):
            conn.execute(path.read_text(encoding="utf-8"))  # no parameters, so several statements are allowed
            print(f"applied {path.name}")


if __name__ == "__main__":
    main()
