"""Tests for Decision Log API endpoints (US-010)."""
import pytest
from fastapi.testclient import TestClient
from api.main import app
from api import data_service

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_decisions():
    """Reset decision log before each test."""
    data_service._decision_log.clear()
    data_service._decision_counter = 0
    yield
    data_service._decision_log.clear()
    data_service._decision_counter = 0


def test_list_decisions_empty():
    resp = client.get("/api/v1/decisions")
    assert resp.status_code == 200
    body = resp.json()
    assert body["decisions"] == []
    assert body["total"] == 0


def test_create_decision_approved():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-rec-1",
        "decision": "approved",
    })
    assert resp.status_code == 200
    body = resp.json()
    assert body["id"] == "dec-1"
    assert body["decision"] == "approved"
    assert "decided_at" in body


def test_create_decision_dismissed():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-rec-2",
        "decision": "dismissed",
    })
    assert resp.status_code == 200
    assert resp.json()["decision"] == "dismissed"


def test_create_decision_invalid():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-rec-1",
        "decision": "invalid",
    })
    assert resp.status_code in (400, 422)


def test_list_decisions_after_create():
    client.post("/api/v1/decisions", json={"recommendation_id": "r1", "decision": "approved"})
    client.post("/api/v1/decisions", json={"recommendation_id": "r2", "decision": "dismissed"})
    resp = client.get("/api/v1/decisions")
    body = resp.json()
    assert body["total"] == 2
    assert len(body["decisions"]) == 2


def test_filter_decisions():
    client.post("/api/v1/decisions", json={"recommendation_id": "r1", "decision": "approved"})
    client.post("/api/v1/decisions", json={"recommendation_id": "r2", "decision": "dismissed"})

    resp = client.get("/api/v1/decisions?filter=approved")
    assert resp.json()["total"] == 1
    assert resp.json()["decisions"][0]["decision"] == "approved"

    resp = client.get("/api/v1/decisions?filter=dismissed")
    assert resp.json()["total"] == 1
    assert resp.json()["decisions"][0]["decision"] == "dismissed"


def test_delete_decision():
    client.post("/api/v1/decisions", json={"recommendation_id": "r1", "decision": "approved"})
    resp = client.delete("/api/v1/decisions/dec-1")
    assert resp.status_code == 200
    assert resp.json()["ok"] is True

    resp = client.get("/api/v1/decisions")
    assert resp.json()["total"] == 0


def test_delete_decision_not_found():
    resp = client.delete("/api/v1/decisions/nonexistent")
    assert resp.status_code == 404
