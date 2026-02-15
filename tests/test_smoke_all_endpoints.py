"""Smoke test: hit every API endpoint and verify 200 responses."""
import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

ENDPOINTS = [
    "/api/portfolio",
    "/api/analytics",
    "/api/settings",
    "/api/v1/campaigns",
    "/api/v1/products",
    "/api/v1/negatives",
    "/api/v1/morning-brief",
    "/api/v1/recommendations",
    "/api/v1/decisions",
    "/api/v1/anomalies",
    "/api/v1/budget-pacing",
    "/api/v1/harvest-candidates",
    "/api/v1/competitor-terms",
    "/api/health",
]


@pytest.mark.parametrize("endpoint", ENDPOINTS)
def test_endpoint_returns_200(endpoint: str):
    resp = client.get(endpoint)
    assert resp.status_code == 200, f"{endpoint} returned {resp.status_code}: {resp.text[:200]}"


def test_decision_log_post():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-smoke-123",
        "decision": "approved",
    })
    assert resp.status_code == 200
