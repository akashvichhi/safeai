from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
SNAPSHOT_PATH = PROJECT_ROOT / "service-usage.json"
WEB_DIST = PROJECT_ROOT / "web" / "dist"
