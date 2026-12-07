# SafeAI service usage dashboard

This dashboard uses the supplied `service-usage.json` to show daily traffic and error rates. Use the service filter to investigate a single service. The [project decisions](docs/decisions.md) describe how the metrics and data gaps are handled.

## Development

The backend uses Python 3.13 or later and uv. From the `api` directory, run `uv sync --frozen` to install the locked dependencies and `uv run --frozen pytest` to run the data-cleaning tests.

The snapshot reader preserves USD amounts as exact decimals. It rejects negative request or error counts and rows with more errors than requests. Cleaning collapses duplicate observations and reports conflicting observations as data gaps. See [the data-handling decision](docs/decisions.md#2-keep-only-unambiguous-service-observations).

## Run the entire app

With Docker and Docker Compose installed and running, run this from the project root:

```sh
docker compose up --build
```

Open [the dashboard](http://127.0.0.1:8000). The image builds the React frontend and serves it with FastAPI from the same origin. Stop it with Ctrl+C.

## Run the API

With Python 3.13 or later and uv installed, run this from the project root:

```sh
uv run --directory api --locked uvicorn app.main:create_app --factory
```

Open the [API documentation](http://127.0.0.1:8000/docs) for the response schema and to try the service filter.

- `GET /api/v1/service-usage` returns the latest-day summary, 30-day trend, service options, latest metrics by service, cleaned observations, and conflicts. Pass `?service=search` to filter the response.
- `GET /api/health` confirms that the snapshot loaded and the API is ready.

Rates are decimal strings in percent units, and the change is a decimal string in percentage points. Unavailable values are `null`. The daily and baseline counts show how many observations contributed relative to the service-region pairs observed in the snapshot. The dashboard labels a partial baseline with its observed and expected counts.
