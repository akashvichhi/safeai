from fastapi import APIRouter

from app.schemas.resources.dashboard_resource import DashboardResponse
from app.services.dashboard_service import DashboardService


def create_dashboard_router(dashboard: DashboardService) -> APIRouter:
    router = APIRouter()

    @router.get("/service-usage", response_model=DashboardResponse)
    def get_service_usage(service: str | None = None) -> DashboardResponse:
        return DashboardResponse(data=dashboard.get_dashboard(service))

    return router
