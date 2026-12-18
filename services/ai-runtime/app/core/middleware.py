"""Starlette middleware for request correlation ids."""

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

from app.core.request_id import REQUEST_ID_HEADER, resolve_request_id


class RequestIdMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):  # type: ignore[no-untyped-def]
        request_id = resolve_request_id(request.headers.get(REQUEST_ID_HEADER))
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers[REQUEST_ID_HEADER] = request_id
        return response
