"""FastAPI application factory for Sentinel AI Runtime."""

from fastapi import FastAPI

from app.api.routes.health import router as health_router
from app.core.config import get_settings
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging
from app.core.middleware import RequestIdMiddleware


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging()

    app = FastAPI(
        title="Sentinel AI Service - AI Runtime",
        version=settings.app_version,
        description="B01 infrastructure skeleton. Business capabilities start in B03+.",
        docs_url="/docs",
        redoc_url=None,
    )
    app.add_middleware(RequestIdMiddleware)
    app.include_router(health_router, prefix="/api/v1")
    register_exception_handlers(app)
    return app


app = create_app()
