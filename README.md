# SafeAI service usage dashboard

This take-home project uses the supplied `service-usage.json` to build a daily operations dashboard. The frontend and API are planned in [the project decisions](docs/decisions.md).

## Development

The backend uses Python 3.13 or later and uv. From the `api` directory, run `uv sync --frozen` to install the locked dependencies and `uv run --frozen pytest` to run the data-cleaning tests.

The snapshot reader preserves USD amounts as exact decimals. Cleaning collapses duplicate observations and reports conflicting observations as data gaps. See [the data-handling decision](docs/decisions.md#2-keep-only-unambiguous-service-observations).
