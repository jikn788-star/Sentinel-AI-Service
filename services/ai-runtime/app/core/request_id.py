"""Request correlation-id utilities shared by middleware and error handlers."""

from __future__ import annotations

import re
import uuid

REQUEST_ID_HEADER = "X-Request-ID"
_SAFE_REQUEST_ID = re.compile(r"^[A-Za-z0-9._-]{1,64}$")


def resolve_request_id(incoming: str | None) -> str:
    if incoming and _SAFE_REQUEST_ID.match(incoming):
        return incoming
    return uuid.uuid4().hex


def get_request_id(request) -> str:  # type: ignore[no-untyped-def]
    return getattr(request.state, "request_id", "unknown")
