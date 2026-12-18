"""B01 system health endpoint."""

from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import get_settings

router = APIRouter(tags=["System"])


class HealthResponse(BaseModel):
    status: Literal["UP"] = "UP"
    service: str = "ai-runtime"
    version: str
    timestamp: datetime


@router.get("/health", response_model=HealthResponse, operation_id="getAiRuntimeHealth")
def health() -> HealthResponse:
    return HealthResponse(
        version=get_settings().app_version,
        timestamp=datetime.now(timezone.utc),
    )
