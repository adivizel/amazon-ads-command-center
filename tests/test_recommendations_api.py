"""Tests for the /api/v1/recommendations endpoint and v2 fields."""

import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)


def test_recommendations_returns_list():
    resp = client.get("/api/v1/recommendations")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


def test_recommendations_have_v2_fields():
    resp = client.get("/api/v1/recommendations")
    data = resp.json()
    if len(data) == 0:
        pytest.skip("No recommendations generated from demo data")
    rec = data[0]
    # v2 fields
    assert "confidence_level" in rec
    assert rec["confidence_level"] in ("low", "medium", "high")
    assert "is_learning" in rec
    assert isinstance(rec["is_learning"], bool)
    assert "waterfall_agreement" in rec
    wa = rec["waterfall_agreement"]
    assert "agreeing" in wa
    assert "total" in wa
    assert wa["total"] == 4
    assert 1 <= wa["agreeing"] <= 4
    assert "action" in rec
    assert rec["action"] in ("BID_DOWN", "BID_UP", "BID_UP_NEW", "NEGATIVE_CANDIDATE",
                              "BUDGET_INCREASE", "BUDGET_DECREASE", "MANUAL_REVIEW", "STABLE")
    assert "severity" in rec
    assert "confidence_score" in rec
    assert "time_layer" in rec


def test_recommendations_no_stable():
    """STABLE recommendations should be filtered out."""
    resp = client.get("/api/v1/recommendations")
    data = resp.json()
    for rec in data:
        assert rec["action"] != "STABLE"


def test_recommendations_sorted_by_confidence():
    resp = client.get("/api/v1/recommendations")
    data = resp.json()
    if len(data) < 2:
        pytest.skip("Need at least 2 recommendations")
    scores = [r["confidence_score"] for r in data]
    assert scores == sorted(scores, reverse=True)


def test_recommendations_portfolio_filter():
    resp = client.get("/api/v1/recommendations?portfolio=All")
    all_recs = resp.json()
    if len(all_recs) == 0:
        pytest.skip("No recommendations")
    # Get a specific portfolio
    pf = all_recs[0]["product_family"]
    resp2 = client.get(f"/api/v1/recommendations?portfolio={pf}")
    filtered = resp2.json()
    assert len(filtered) <= len(all_recs)
    for r in filtered:
        assert r["product_family"].lower() == pf.lower()
