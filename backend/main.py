"""Hot Dog API entrypoint. Vercel serves `main:app`; locally: `uv run uvicorn main:app --port 8000`.

The Vercel rewrite `/api/(.*)` passes the original path through, so every route carries the `/api` prefix.
Nothing here connects to anything or reads the environment at import time.
"""

import logging

from fastapi import FastAPI

from hotdog_api.errors import register_error_handlers
from hotdog_api.routers import classifications, classify, health, images

# The app's own log lines (one JSON line per classify outcome) at INFO; libraries stay at their defaults.
logging.getLogger("hotdog").setLevel(logging.INFO)
if not logging.getLogger().handlers:
    logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(name)s %(message)s")

app = FastAPI(
    title="Hot Dog API",
    version="0.1.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)

register_error_handlers(app)
for module in (health, classify, images, classifications):
    app.include_router(module.router)
