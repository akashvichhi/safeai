from pathlib import Path

from fastapi import FastAPI, HTTPException
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import FileResponse, PlainTextResponse, Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope

IMMUTABLE_ASSET_CACHE = "public, max-age=31536000, immutable"


class FrontendAssets(StaticFiles):
    async def get_response(self, path: str, scope: Scope) -> Response:
        try:
            response = await super().get_response(path, scope)
        except StarletteHTTPException as error:
            if error.status_code == 404:
                return PlainTextResponse("Not found.", status_code=404)
            raise
        response.headers["Cache-Control"] = IMMUTABLE_ASSET_CACHE
        return response


def register_web_frontend(app: FastAPI, dist: Path) -> None:
    app.mount("/assets", FrontendAssets(directory=dist / "assets"))

    @app.get("/{path:path}", include_in_schema=False)
    def web_page(path: str) -> FileResponse:
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=404)
        return FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache"})
