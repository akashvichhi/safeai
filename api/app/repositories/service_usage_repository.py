import json
from decimal import Decimal
from pathlib import Path
from typing import Annotated

from pydantic import Field, TypeAdapter

from app.schemas.resources.service_usage_resource import ServiceUsageResource

SERVICE_USAGE_ROWS: TypeAdapter[list[ServiceUsageResource]] = TypeAdapter(
    Annotated[list[ServiceUsageResource], Field(min_length=1)]
)


def load_service_usage(path: Path) -> list[ServiceUsageResource]:
    with path.open(encoding="utf-8") as snapshot:
        records: object = json.load(snapshot, parse_float=Decimal)
    return SERVICE_USAGE_ROWS.validate_python(records)
