# Decisions

## 1. Use FastAPI and React with the supplied JSON snapshot

**Context.** The assignment needs a small HTTP API, a service filter, and a one-command startup for a fixed dataset.

**Options.** Serve an interactive page with React or use server-rendered HTML. Read the snapshot directly or import it into a database.

**Decision.** Use Python 3.13 with FastAPI, React 19 with strict TypeScript and Vite, and Mantine for the dashboard. Keep the snapshot in JSON and let the Python service own the cleaning and calculations.

**Consequences.** The project can use the existing backend and frontend conventions. The API and UI need separate build tooling. JSON keeps startup and deployment independent of database setup.

## 2. Keep only unambiguous service observations

**Context.** Some rows repeat, two differently cased service names claim the same date and region with conflicting measurements, and some values are missing or unusual.

**Options.** Sum collisions, choose one record, or exclude both conflicting records and disclose the gap.

**Decision.** Normalize service names by trimming and lowercasing. Collapse identical observations keyed by date, normalized service, and region. If the same key has distinct measurements, exclude the entire group and report it as a conflict. Preserve missing p95 latency as null and retain signed cost as an exact decimal in the data layer. Leave absent observations absent.

**Consequences.** Conflicts cannot inflate requests or errors. Views covering a conflict may show partial data and should identify the gap. The source file stays available for reconciliation.

**Runtime dependency.** Pydantic validates snapshot rows and defines typed resource shapes.

## 3. Show latest-day traffic, error rate, and change

**Context.** The operations lead needs a quick read on traffic and reliability, with numbers that also make sense when filtered to one service.

**Options.** Average individual error rates or divide total errors by total requests. Compare against the previous day or the previous seven calendar days.

**Decision.** Use the snapshot's latest date across all services as the reference date for every filter. Show total requests that day, errors divided by requests that day, and the difference between that rate and the pooled rate over the seven preceding calendar days. Express the difference in percentage points. Compute it before rounding and display rates and changes to two decimal places.

Include only usable observations. Identify partial coverage when an expected observation is absent or conflicted. Show a missing daily request count as unavailable if there are no usable observations that day. A zero request denominator makes the corresponding error rate and any change that depends on it unavailable. Keep missing days as gaps in the trend.

**Consequences.** The baseline weights each request equally, so a low-volume service or day cannot skew the aggregate through an unweighted average. The service filter changes the observations contributing to each number while keeping the dates comparable.

On October 30, the cleaned snapshot yields 1,693,167 requests, a 0.76% error rate, and a +0.22 percentage-point change across all services. For `search`, the values are 276,439 requests, 3.59%, and +1.27 percentage points.

## 4. Serve one dashboard response

**Context.** The dashboard uses a fixed 30-day snapshot and needs its summary, trend, and observations to reflect the same selection.

**Options.** Serve separate requests for each dashboard section or bundle them into one response.

**Decision.** Load and clean the snapshot at startup. Serve a dashboard resource with an optional service filter. Use the service-region pairs seen anywhere in the snapshot, including conflicts, to count expected observations per day.

**Consequences.** One request loads a consistent view. The coverage calculation assumes a stable set of service-region pairs over the snapshot. If a service starts or stops operating in a region partway through those 30 days, its absent days count as gaps.

**Runtime dependencies.** FastAPI provides routing, validation, and the OpenAPI schema. Uvicorn runs the ASGI application locally.

## 5. Build and serve the dashboard in one container

**Context.** A reviewer needs one command to start both the page and the API.

**Options.** Run the development servers separately or build React in a Docker stage and serve the static output through FastAPI.

**Decision.** Docker Compose builds the frontend using the npm lockfile and installs the backend using the uv lockfile. The final image serves both on port 8000.

**Consequences.** Startup requires Docker and Compose. The runtime serves the API and interface from the same origin and needs no Node process.

**Frontend dependencies.** React and React DOM render the UI. Mantine Core provides accessible controls and layout, Mantine Hooks is its peer dependency, and Mantine Charts uses Recharts for the daily trend. TanStack Query handles caching and loading, React Router holds filter state in the URL, and React Error Boundary provides the render fallback.
