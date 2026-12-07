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
