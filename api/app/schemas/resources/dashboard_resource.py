from datetime import date
from decimal import Decimal

from pydantic import BaseModel

from app.schemas.resources.service_usage_resource import (
    ServiceUsageKeyResource,
    ServiceUsageResource,
)


class DailyUsageResource(BaseModel):
    date: date
    requests: int | None
    error_rate_percent: Decimal | None
    observed: int
    expected: int


class UsageSummaryResource(BaseModel):
    requests: int | None
    error_rate_percent: Decimal | None
    baseline_error_rate_percent: Decimal | None
    error_rate_change_pp: Decimal | None
    baseline_observed: int
    baseline_expected: int


class DailyUsageResourceByService(BaseModel):
    service: str
    usage: DailyUsageResource


class DashboardResource(BaseModel):
    reference_date: date
    services: tuple[str, ...]
    selected_service: str | None
    summary: UsageSummaryResource
    trend: tuple[DailyUsageResource, ...]
    latest_by_service: tuple[DailyUsageResourceByService, ...]
    observations: tuple[ServiceUsageResource, ...]
    conflicts: tuple[ServiceUsageKeyResource, ...]


class DashboardResponse(BaseModel):
    data: DashboardResource
