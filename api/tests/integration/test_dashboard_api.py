from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from tests.factories import SERVICE, usage_row

FIRST = date(2026, 10, 21)
SECOND = date(2026, 10, 22)
LATEST = date(2026, 10, 23)
OTHER_SERVICE = "search"


@pytest.fixture
def snapshot_path(tmp_path: Path) -> Path:
    rows = (
        usage_row(day=FIRST, requests=100, errors=10),
        usage_row(day=SECOND, requests=900, errors=0),
        usage_row(day=LATEST, requests=200, errors=10),
        usage_row(day=FIRST, service=OTHER_SERVICE, requests=800, errors=0),
        usage_row(day=LATEST, service=OTHER_SERVICE, requests=0, errors=0),
    )
    path = tmp_path / "snapshot.json"
    path.write_text(
        "[" + ",".join(row.model_dump_json() for row in rows) + "]", "utf-8"
    )
    return path


@pytest.fixture
def client(snapshot_path: Path) -> TestClient:
    return TestClient(create_app(snapshot_path))


def test_dashboard_calculates_a_request_weighted_baseline(client: TestClient) -> None:
    response = client.get("/api/v1/service-usage")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["services"] == [SERVICE, OTHER_SERVICE]
    assert data["reference_date"] == LATEST.isoformat()
    assert data["summary"]["requests"] == 200
    assert data["summary"]["error_rate_percent"] == "5"
    assert data["summary"]["baseline_observed"] == 3
    assert data["summary"]["baseline_expected"] == 14
    assert data["trend"][1]["observed"] == 1
    assert data["trend"][1]["expected"] == 2

    filtered = client.get("/api/v1/service-usage", params={"service": SERVICE})
    assert filtered.status_code == 200
    data = filtered.json()["data"]
    assert data["summary"]["baseline_error_rate_percent"] == "1"
    assert data["summary"]["error_rate_change_pp"] == "4"
    assert len(data["observations"]) == 3
    assert [row["service"] for row in data["latest_by_service"]] == [SERVICE]


def test_filter_retains_calendar_gaps_and_zero_request_days(client: TestClient) -> None:
    response = client.get("/api/v1/service-usage", params={"service": OTHER_SERVICE})
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["trend"][1]["requests"] is None
    assert data["summary"]["requests"] == 0
    assert data["summary"]["error_rate_percent"] is None
    assert data["summary"]["error_rate_change_pp"] is None


def test_health_and_http_error_contract(client: TestClient) -> None:
    assert client.get("/api/health").json() == {"data": {"status": "ok"}}
    unknown = client.get("/api/v1/service-usage", params={"service": "unknown"})
    assert unknown.status_code == 404
    assert unknown.json() == {"error": "Service not found."}
    missing = client.get("/api/v1/unknown")
    assert missing.status_code == 404
    assert missing.json() == {"error": "Not found."}
    wrong_method = client.post("/api/v1/service-usage")
    assert wrong_method.status_code == 405
    assert wrong_method.json() == {"error": "Method not allowed."}


def test_service_query_trims_whitespace_and_rejects_blank_values(
    client: TestClient,
) -> None:
    padded = client.get("/api/v1/service-usage", params={"service": f" {SERVICE} "})
    assert padded.status_code == 200
    assert padded.json()["data"]["selected_service"] == SERVICE

    blank = client.get("/api/v1/service-usage", params={"service": " "})
    assert blank.status_code == 422
    assert blank.json() == {"error": "Invalid request."}


def test_serves_frontend_and_keeps_unknown_api_routes_as_json(
    snapshot_path: Path, tmp_path: Path
) -> None:
    dist = tmp_path / "dist"
    assets = dist / "assets"
    assets.mkdir(parents=True)
    (dist / "index.html").write_text("<html>Dashboard</html>", encoding="utf-8")
    (assets / "dashboard.js").write_text("export {};", encoding="utf-8")

    with TestClient(create_app(snapshot_path, web_dist=dist)) as combined:
        index = combined.get("/")
        assert index.text == "<html>Dashboard</html>"
        assert index.headers["Cache-Control"] == "no-cache"
        asset = combined.get("/assets/dashboard.js")
        assert asset.status_code == 200
        assert "immutable" in asset.headers["Cache-Control"]
        missing_asset = combined.get("/assets/missing.js")
        assert missing_asset.status_code == 404
        assert missing_asset.text == "Not found."
        assert combined.get("/api/v1/unknown").json() == {"error": "Not found."}
        assert combined.get("/somewhere").text == "<html>Dashboard</html>"
        assert combined.head("/somewhere").content == b""
        unknown = combined.post("/api/v1/unknown")
        assert unknown.status_code == 404
        assert unknown.json() == {"error": "Not found."}
        assert combined.post("/api/v1/service-usage").status_code == 405
