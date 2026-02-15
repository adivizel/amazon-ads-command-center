"""Tests for US-012: Enhanced Negatives endpoint."""
import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)


def test_negatives_endpoint_returns_list():
    resp = client.get("/api/v1/negatives")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


def test_negatives_have_confidence_and_waterfall():
    resp = client.get("/api/v1/negatives")
    data = resp.json()
    if len(data) == 0:
        pytest.skip("No negative candidates in demo data")
    item = data[0]
    assert "confidence_level" in item
    assert item["confidence_level"] in ("low", "medium", "high")
    assert "confidence_score" in item
    assert "waterfall_agreement" in item
    wf = item["waterfall_agreement"]
    assert "signals" in wf
    assert "agreeing" in wf
    assert "total" in wf
    assert len(wf["signals"]) == 4
    assert wf["signals"][0]["key"] == "1d"
    assert wf["signals"][3]["key"] == "lifetime"


def test_negatives_all_zero_orders():
    resp = client.get("/api/v1/negatives")
    data = resp.json()
    for item in data:
        assert item["orders"] == 0
        assert item["spend"] > 7
        assert item["clicks"] > 4


def test_negatives_sort_by_clicks():
    resp = client.get("/api/v1/negatives?sort_by=clicks")
    data = resp.json()
    if len(data) < 2:
        pytest.skip("Not enough data")
    for i in range(len(data) - 1):
        assert data[i]["clicks"] >= data[i + 1]["clicks"]


def test_negatives_sort_by_confidence():
    resp = client.get("/api/v1/negatives?sort_by=confidence")
    data = resp.json()
    if len(data) < 2:
        pytest.skip("Not enough data")
    for i in range(len(data) - 1):
        assert data[i]["confidence_score"] >= data[i + 1]["confidence_score"]


def test_negatives_sort_by_spend():
    resp = client.get("/api/v1/negatives?sort_by=spend")
    data = resp.json()
    if len(data) < 2:
        pytest.skip("Not enough data")
    for i in range(len(data) - 1):
        assert data[i]["spend"] >= data[i + 1]["spend"]


def test_negatives_portfolio_filter():
    resp = client.get("/api/v1/negatives")
    data = resp.json()
    if len(data) == 0:
        pytest.skip("No data")
    pf = data[0]["product_family"]
    resp2 = client.get(f"/api/v1/negatives?portfolio={pf}")
    data2 = resp2.json()
    assert all(item["product_family"] == pf for item in data2)


def test_negatives_have_required_fields():
    resp = client.get("/api/v1/negatives")
    data = resp.json()
    if len(data) == 0:
        pytest.skip("No data")
    required = ["search_term", "keyword", "campaign_name", "product_family",
                 "clicks", "spend", "orders", "confidence_level", "waterfall_agreement", "negative_reason"]
    for field in required:
        assert field in data[0], f"Missing field: {field}"


def test_bulk_approve_creates_decision():
    """Test that posting a negative decision works via decisions endpoint."""
    resp = client.post("/api/v1/decisions", json={
        "recommendation_id": "neg-test-term::test-campaign",
        "decision": "approved",
    })
    assert resp.status_code == 200
    result = resp.json()
    assert result["decision"] == "approved"
    assert "id" in result
