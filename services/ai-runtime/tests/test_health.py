from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint_returns_contract_shape() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "UP"
    assert body["service"] == "ai-runtime"
    assert body["version"] == "0.1.0"
    assert body["timestamp"]
    assert response.headers["X-Request-ID"]


def test_caller_request_id_is_echoed() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health", headers={"X-Request-ID": "b01-ai-smoke-001"})

    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "b01-ai-smoke-001"


def test_request_id_is_generated_when_missing() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert len(response.headers["X-Request-ID"]) >= 16
