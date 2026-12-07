from datetime import date
from decimal import Decimal

from app.schemas.resources.service_usage_resource import ServiceUsageResource

OBSERVATION_DATE = date(2026, 10, 19)
REGION = "ap-south-1"
SERVICE = "payments-api"
REQUESTS = 100
ERRORS = 3
P95_LATENCY = 180
COST = Decimal("12.34")


def usage_row(
    *,
    service: str = SERVICE,
    region: str = REGION,
    requests: int = REQUESTS,
    errors: int = ERRORS,
    day: date = OBSERVATION_DATE,
    p95_ms: int | None = P95_LATENCY,
    cost_usd: Decimal = COST,
) -> ServiceUsageResource:
    return ServiceUsageResource(
        date=day,
        service=service,
        region=region,
        requests=requests,
        errors=errors,
        p95_ms=p95_ms,
        cost_usd=cost_usd,
    )
