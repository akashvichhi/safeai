from pathlib import Path

from fastapi import FastAPI
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import FileResponse, PlainTextResponse, Response
from starlette.staticfiles import StaticFiles
from starlette.types import Receive, Scope, Send

from app.constants.messages import NOT_FOUND

IMMUTABLE_ASSET_CACHE = "public, max-age=31536000, immutable"


class FrontendAssets(StaticFiles):
    async def get_response(self, path: str, scope: Scope) -> Response:
        try:
            response = await super().get_response(path, scope)
        except StarletteHTTPException as error:
            if error.status_code == 404:
                return PlainTextResponse(NOT_FOUND, status_code=404)
            raise
        response.headers["Cache-Control"] = IMMUTABLE_ASSET_CACHE
        return response


def register_web_frontend(app: FastAPI, dist: Path) -> None:
    app.mount("/assets", FrontendAssets(directory=dist / "assets"))
    api_not_found = app.router.default

    async def web_page(scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope["method"] not in ("GET", "HEAD"):
            await api_not_found(scope, receive, send)
            return
        path: str = scope["path"].removeprefix(scope.get("root_path", ""))
        if path == "/api" or path.startswith("/api/"):
            await api_not_found(scope, receive, send)
            return
        index = FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache"})
        await index(scope, receive, send)

    app.router.default = web_page
