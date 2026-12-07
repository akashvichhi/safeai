from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class ServiceUsageKeyResource(BaseModel):
    model_config = ConfigDict(frozen=True)

    date: date
    service: str
    region: str


class ServiceUsageResource(ServiceUsageKeyResource):
    requests: int
    errors: int
    p95_ms: int | None
    cost_usd: Decimal


class CleanedServiceUsageResource(BaseModel):
    model_config = ConfigDict(frozen=True)

    rows: tuple[ServiceUsageResource, ...]
    conflicts: tuple[ServiceUsageKeyResource, ...]
