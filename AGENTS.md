# SafeAI service usage dashboard

An operations dashboard for reviewing daily service usage and reliability. See [requirements](docs/requirements.md).

Read [common standards](docs/standards/common.md) before changing the project and the [HTTP API contract](docs/standards/api-contract.md) before working on the API or its client. Read the corresponding app's `AGENTS.md` before editing `api/` or `web/`.

## Testing and commits

For this project, implement the code first, then write the relevant tests. Run those tests once they are written, fix any failures, and run the applicable full checks before committing. This overrides the common standards' test-first workflow and separate failing-test commits. Keep commits incremental and limited to one logical change. Each commit and push still requires explicit user approval.

- `api/` holds the Python and FastAPI backend.
- `web/` holds the React and TypeScript frontend.
- `docs/` holds requirements, decisions, and project standards.
- Dates represent calendar dates from the dataset and display in ISO 8601. They have no time-of-day or time-zone conversion.
- Costs are in USD.
- The dashboard and its read-only service-usage and health endpoints are public.
