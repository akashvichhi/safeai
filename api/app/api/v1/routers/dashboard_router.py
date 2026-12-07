from typing import Annotated

from fastapi import APIRouter
from pydantic import StringConstraints

from app.schemas.resources.dashboard_resource import DashboardResponse
from app.services.dashboard_service import DashboardService

ServiceFilter = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


def create_dashboard_router(dashboard: DashboardService) -> APIRouter:
    router = APIRouter()

    @router.get("/service-usage", response_model=DashboardResponse)
    def get_service_usage(service: ServiceFilter | None = None) -> DashboardResponse:
        return DashboardResponse(data=dashboard.get_dashboard(service))

    return router
