from fastapi.testclient import TestClient

from app.main import app


def test_unknown_route_uses_unified_error_shape() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/does-not-exist", headers={"X-Request-ID": "b01-not-found"})

    assert response.status_code == 404
    assert response.headers["X-Request-ID"] == "b01-not-found"
    body = response.json()
    assert body["code"] == "HTTP_404"
    assert body["message"] == "Not Found"
    assert body["requestId"] == "b01-not-found"
    assert body["details"] is None
