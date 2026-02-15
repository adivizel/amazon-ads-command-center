"""Tests for Decision Log CRUD endpoints."""

import pytest
from fastapi.testclient import TestClient

from api.main import app
from api import data_service


@pytest.fixture(autouse=True)
def reset_decisions():
    """Reset decision log between tests."""
    data_service._decision_log.clear()
    data_service._decision_counter = 0
    yield
    data_service._decision_log.clear()
    data_service._decision_counter = 0


client = TestClient(app)


def test_create_decision_approved():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-rec-1",
        "decision": "approved",
    })
    assert resp.status_code == 200
    body = resp.json()
    assert body["id"] == "dec-1"
    assert body["decision"] == "approved"
    assert body["recommendation_id"] == "test-rec-1"
    assert "decided_at" in body
    assert "recommendation_snapshot" in body


def test_create_decision_dismissed():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "test-rec-2",
        "decision": "dismissed",
    })
    assert resp.status_code == 200
    assert resp.json()["decision"] == "dismissed"


def test_create_decision_invalid():
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "x",
        "decision": "maybe",
    })
    assert resp.status_code == 400


def test_list_decisions_empty():
    resp = client.get("/api/v1/decisions")
    assert resp.status_code == 200
    body = resp.json()
    assert body["decisions"] == []
    assert body["total"] == 0


def test_list_decisions_sorted_desc():
    client.post("/api/v1/decisions", json={"recommendation_id": "a", "decision": "approved"})
    client.post("/api/v1/decisions", json={"recommendation_id": "b", "decision": "dismissed"})
    resp = client.get("/api/v1/decisions")
    body = resp.json()
    assert body["total"] == 2
    # Most recent first
    assert body["decisions"][0]["recommendation_id"] == "b"
    assert body["decisions"][1]["recommendation_id"] == "a"


def test_delete_decision():
    resp = client.post("/api/v1/decisions", json={"recommendation_id": "x", "decision": "approved"})
    dec_id = resp.json()["id"]
    del_resp = client.delete(f"/api/v1/decisions/{dec_id}")
    assert del_resp.status_code == 200
    # Verify gone
    list_resp = client.get("/api/v1/decisions")
    assert list_resp.json()["total"] == 0


def test_delete_decision_not_found():
    resp = client.delete("/api/v1/decisions/nonexistent")
    assert resp.status_code == 404


def test_decision_has_required_fields():
    client.post("/api/v1/decisions", json={"recommendation_id": "r1", "decision": "approved"})
    resp = client.get("/api/v1/decisions")
    dec = resp.json()["decisions"][0]
    for field in ["id", "keyword", "campaign", "action", "decision", "decided_at", "recommendation_snapshot"]:
        assert field in dec, f"Missing field: {field}"
