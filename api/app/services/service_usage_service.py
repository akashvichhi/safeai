from collections.abc import Iterable
from datetime import date

from app.schemas.resources.service_usage_resource import (
    CleanedServiceUsageResource,
    ServiceUsageKeyResource,
    ServiceUsageResource,
)


def clean_service_usage(
    rows: Iterable[ServiceUsageResource],
) -> CleanedServiceUsageResource:
    observations: dict[tuple[date, str, str], set[ServiceUsageResource]] = {}
    for row in rows:
        service = row.service.strip().lower()
        key = (row.date, service, row.region)
        normalized = row.model_copy(update={"service": service})
        observations.setdefault(key, set()).add(normalized)

    cleaned_rows: list[ServiceUsageResource] = []
    conflicts: list[ServiceUsageKeyResource] = []
    for (day, service, region), candidates in sorted(observations.items()):
        if len(candidates) == 1:
            cleaned_rows.extend(candidates)
        else:
            conflicts.append(
                ServiceUsageKeyResource(date=day, service=service, region=region)
            )

    return CleanedServiceUsageResource(
        rows=tuple(cleaned_rows), conflicts=tuple(conflicts)
    )
