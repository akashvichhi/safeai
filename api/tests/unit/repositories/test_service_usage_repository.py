from decimal import Decimal
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.repositories.service_usage_repository import load_service_usage
from tests.factories import usage_row


def test_load_preserves_json_decimal_precision(tmp_path: Path) -> None:
    cost = Decimal("-130.280000000000000001")
    row = usage_row(p95_ms=None, cost_usd=cost)
    payload = row.model_dump_json().replace(f'"{cost}"', str(cost))
    snapshot = tmp_path / "service_usage.json"
    snapshot.write_text(f"[{payload}]", encoding="utf-8")

    assert load_service_usage(snapshot) == [row]


def test_load_rejects_an_empty_snapshot(tmp_path: Path) -> None:
    snapshot = tmp_path / "service_usage.json"
    snapshot.write_text("[]", encoding="utf-8")

    with pytest.raises(ValidationError, match="at least 1 item"):
        load_service_usage(snapshot)
