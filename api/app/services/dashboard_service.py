from collections import defaultdict
from collections.abc import Sequence
from datetime import date, timedelta
from decimal import Decimal

from app.schemas.resources.dashboard_resource import (
    DailyUsageResource,
    DailyUsageResourceByService,
    DashboardResource,
    UsageSummaryResource,
)
from app.schemas.resources.service_usage_resource import (
    CleanedServiceUsageResource,
    ServiceUsageResource,
)

BASELINE_DAYS = 7
PERCENT_FACTOR = 100
ONE_DAY = timedelta(days=1)


class UnknownServiceError(Exception):
    pass


def error_rate(rows: Sequence[ServiceUsageResource]) -> Decimal | None:
    requests = sum(row.requests for row in rows)
    if requests == 0:
        return None
    return Decimal(sum(row.errors for row in rows) * PERCENT_FACTOR) / requests


def daily_usage(
    day: date, rows: Sequence[ServiceUsageResource], expected: int
) -> DailyUsageResource:
    return DailyUsageResource(
        date=day,
        requests=sum(row.requests for row in rows) if rows else None,
        error_rate_percent=error_rate(rows),
        observed=len(rows),
        expected=expected,
    )


class DashboardService:
    def __init__(self, snapshot: CleanedServiceUsageResource) -> None:
        self._snapshot = snapshot
        keys = (*snapshot.rows, *snapshot.conflicts)
        self._first_date = min(row.date for row in keys)
        self._reference_date = max(row.date for row in keys)
        self._regions: dict[str, set[str]] = defaultdict(set)
        for row in keys:
            self._regions[row.service].add(row.region)

    def get_dashboard(self, service: str | None) -> DashboardResource:
        if service is not None and service not in self._regions:
            raise UnknownServiceError

        services = tuple(sorted(self._regions))
        selected = (service,) if service is not None else services
        observations = tuple(
            row for row in self._snapshot.rows if row.service in selected
        )
        conflicts = tuple(
            row for row in self._snapshot.conflicts if row.service in selected
        )
        by_date: dict[date, list[ServiceUsageResource]] = defaultdict(list)
        for row in observations:
            by_date[row.date].append(row)

        expected = sum(len(self._regions[name]) for name in selected)
        day_count = (self._reference_date - self._first_date).days + 1
        trend = tuple(
            daily_usage(day, by_date[day], expected)
            for day in (
                self._first_date + offset * ONE_DAY for offset in range(day_count)
            )
        )
        baseline_start = self._reference_date - timedelta(days=BASELINE_DAYS)
        baseline = tuple(
            row
            for row in observations
            if baseline_start <= row.date < self._reference_date
        )
        latest = trend[-1]
        baseline_rate = error_rate(baseline)
        latest_rate = latest.error_rate_percent
        change = (
            latest_rate - baseline_rate
            if latest_rate is not None and baseline_rate is not None
            else None
        )
        latest_by_service = tuple(
            DailyUsageResourceByService(
                service=name,
                usage=daily_usage(
                    self._reference_date,
                    [
                        row
                        for row in by_date[self._reference_date]
                        if row.service == name
                    ],
                    len(self._regions[name]),
                ),
            )
            for name in selected
        )
        return DashboardResource(
            reference_date=self._reference_date,
            services=services,
            selected_service=service,
            summary=UsageSummaryResource(
                requests=latest.requests,
                error_rate_percent=latest_rate,
                baseline_error_rate_percent=baseline_rate,
                error_rate_change_pp=change,
                baseline_observed=len(baseline),
                baseline_expected=expected * BASELINE_DAYS,
            ),
            trend=trend,
            latest_by_service=latest_by_service,
            observations=observations,
            conflicts=conflicts,
        )
