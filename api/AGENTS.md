# SafeAI backend

Read the [FastAPI standards](../docs/standards/fastapi.md) before editing the backend.

- The supplied JSON snapshot is the data source. Data access is file-based and aggregations run in Python. The health check verifies that the snapshot is ready to serve. See decision 1 in [decisions](../docs/decisions.md).
