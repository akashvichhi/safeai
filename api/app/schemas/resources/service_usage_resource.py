from datetime import date
from decimal import Decimal
from typing import Self

from pydantic import BaseModel, ConfigDict, NonNegativeInt, model_validator


class ServiceUsageKeyResource(BaseModel):
    model_config = ConfigDict(frozen=True)

    date: date
    service: str
    region: str


class ServiceUsageResource(ServiceUsageKeyResource):
    requests: NonNegativeInt
    errors: NonNegativeInt
    p95_ms: int | None
    cost_usd: Decimal

    @model_validator(mode="after")
    def validate_error_count(self) -> Self:
        if self.errors > self.requests:
            raise ValueError("Error count cannot exceed request count.")
        return self


class CleanedServiceUsageResource(BaseModel):
    model_config = ConfigDict(frozen=True)

    rows: tuple[ServiceUsageResource, ...]
    conflicts: tuple[ServiceUsageKeyResource, ...]
