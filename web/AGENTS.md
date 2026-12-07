# SafeAI frontend

Read the [React and TypeScript standards](../docs/standards/react-typescript.md) before editing the frontend.

- One operations dashboard page. The service filter gets its options from the API.
- Build the rendered interface from Mantine components. Use Mantine's `Select` for the service dropdown and Mantine component props for semantic elements.
- Use the browser's Fetch API for the single read-only endpoint. Keep shared data types and response types in separate files under `src/types/`. The API module translates response keys to camelCase for components.
