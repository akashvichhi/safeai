import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.constants.messages import (
    HTTP_ERROR,
    INVALID_REQUEST,
    METHOD_NOT_ALLOWED,
    NOT_FOUND,
    UNEXPECTED_ERROR,
    UNKNOWN_SERVICE,
)
from app.services.dashboard_service import UnknownServiceError

LOGGER = logging.getLogger(__name__)
HTTP_MESSAGES = {404: NOT_FOUND, 405: METHOD_NOT_ALLOWED}


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(UnknownServiceError)
    async def unknown_service(
        _request: Request, _error: UnknownServiceError
    ) -> JSONResponse:
        return JSONResponse({"error": UNKNOWN_SERVICE}, status_code=404)

    @app.exception_handler(RequestValidationError)
    async def validation_error(
        _request: Request, _error: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse({"error": INVALID_REQUEST}, status_code=422)

    @app.exception_handler(HTTPException)
    async def http_error(_request: Request, error: HTTPException) -> JSONResponse:
        return JSONResponse(
            {"error": HTTP_MESSAGES.get(error.status_code, HTTP_ERROR)},
            status_code=error.status_code,
            headers=error.headers,
        )

    @app.exception_handler(Exception)
    async def unexpected_error(_request: Request, error: Exception) -> JSONResponse:
        LOGGER.error("Unhandled API exception", exc_info=error)
        return JSONResponse({"error": UNEXPECTED_ERROR}, status_code=500)
