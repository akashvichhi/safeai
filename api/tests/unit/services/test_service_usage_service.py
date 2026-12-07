from decimal import Decimal

from app.services.service_usage_service import clean_service_usage
from tests.factories import OBSERVATION_DATE, REGION, SERVICE, usage_row


def test_collapses_duplicate_observations_after_normalizing_service() -> None:
    row = usage_row()
    repeated = usage_row(service=" Payments-API ")

    result = clean_service_usage([row, repeated, row])

    assert result.rows == (row,)
    assert result.conflicts == ()


def test_excludes_conflicting_observations_regardless_of_order() -> None:
    row = usage_row()
    conflicting = usage_row(service="Payments-API", requests=row.requests + 1)
    unaffected = usage_row(service="auth-api")

    for rows in ([row, conflicting, unaffected], [unaffected, conflicting, row]):
        result = clean_service_usage(rows)

        assert result.rows == (unaffected,)
        assert len(result.conflicts) == 1
        conflict = result.conflicts[0]
        assert (conflict.date, conflict.service, conflict.region) == (
            OBSERVATION_DATE,
            SERVICE,
            REGION,
        )


def test_preserves_missing_latency_and_exact_signed_cost() -> None:
    row = usage_row(p95_ms=None, cost_usd=Decimal("-130.28"))

    result = clean_service_usage([row])

    assert result.rows == (row,)
    assert result.rows[0].p95_ms is None
    assert result.rows[0].cost_usd.as_tuple() == row.cost_usd.as_tuple()


def test_keeps_observations_from_distinct_regions() -> None:
    first_region = usage_row()
    second_region = usage_row(region="eu-west-1")

    result = clean_service_usage([first_region, second_region])

    assert result.rows == (first_region, second_region)
    assert result.conflicts == ()
