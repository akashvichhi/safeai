from pathlib import Path

from fastapi import APIRouter, FastAPI
from starlette.middleware.gzip import GZipMiddleware

from app.api.v1.routers.dashboard_router import create_dashboard_router
from app.core.config import SNAPSHOT_PATH, WEB_DIST
from app.core.exception_handlers import register_exception_handlers
from app.core.web_frontend import register_web_frontend
from app.repositories.service_usage_repository import load_service_usage
from app.services.dashboard_service import DashboardService
from app.services.service_usage_service import clean_service_usage

GZIP_MINIMUM_SIZE = 1024


def create_app(
    snapshot_path: Path = SNAPSHOT_PATH, *, web_dist: Path | None = None
) -> FastAPI:
    dashboard = DashboardService(clean_service_usage(load_service_usage(snapshot_path)))
    app = FastAPI(title="SafeAI Service Usage")
    app.add_middleware(GZipMiddleware, minimum_size=GZIP_MINIMUM_SIZE)
    register_exception_handlers(app)

    api = APIRouter(prefix="/api/v1")
    api.include_router(create_dashboard_router(dashboard))
    app.include_router(api)

    @app.get("/api/health")
    def health() -> dict[str, dict[str, str]]:
        return {"data": {"status": "ok"}}

    if web_dist is not None:
        register_web_frontend(app, web_dist)

    return app


def create_dashboard_app() -> FastAPI:
    return create_app(web_dist=WEB_DIST)
