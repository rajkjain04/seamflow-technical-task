"""GET /api/health: liveness plus a database check."""

from fastapi import APIRouter, Response
from pydantic import BaseModel

from hotdog_api import db
from hotdog_api.settings import get_settings

router = APIRouter(prefix="/api", tags=["health"])


class Health(BaseModel):
    ok: bool
    db: str
    commit: str | None
    service: str = "backend"
    env: str | None


@router.get("/health", response_model=Health, responses={503: {"model": Health}})
def health(response: Response) -> Health:
    settings = get_settings()
    db_status = db.check_db()
    ok = db_status == "ok"
    response.status_code = 200 if ok else 503
    response.headers["Cache-Control"] = "no-store"
    return Health(ok=ok, db=db_status, commit=settings.vercel_git_commit_sha, env=settings.vercel_env)
