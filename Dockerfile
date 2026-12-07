FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS frontend
WORKDIR /build/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM python:3.13-slim@sha256:168d3a5d10f2152f8e8d77b6843ac82c22a846cfefeef7afdf9aa630404e82a7
ENV PYTHONUNBUFFERED=1 UV_COMPILE_BYTECODE=1
WORKDIR /app/api
COPY api/pyproject.toml api/uv.lock ./
RUN pip install --no-cache-dir uv==0.13.6 \
    && uv sync --locked --no-dev --no-install-project
COPY api/app ./app
COPY service-usage.json /app/service-usage.json
COPY --from=frontend /build/web/dist /app/web/dist
EXPOSE 8000
USER 10001:10001
CMD [".venv/bin/uvicorn", "app.main:create_dashboard_app", "--factory", "--host", "0.0.0.0", "--port", "8000"]
