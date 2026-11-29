"""Hot Dog API entrypoint. Vercel serves `main:app`; locally: `uv run uvicorn main:app --port 8000`.

The Vercel rewrite `/api/(.*)` passes the original path through, so every route carries the `/api` prefix.
Nothing here connects to anything or reads the environment at import time.
"""

from fastapi import FastAPI

from hotdog_api.errors import register_error_handlers
from hotdog_api.routers import health

app = FastAPI(
    title="Hot Dog API",
    version="0.1.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)

register_error_handlers(app)
app.include_router(health.router)
