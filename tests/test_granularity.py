"""Tests for US-004: Daily vs Weekly aggregation toggle on /api/portfolio."""
import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

ENDPOINT = "/api/portfolio"


def test_default_granularity_is_daily():
    r = client.get(ENDPOINT)
    assert r.status_code == 200
    data = r.json()
    assert "kpis" in data
    assert data["kpis"]["granularity"] == "daily"


def test_daily_granularity_explicit():
    r = client.get(f"{ENDPOINT}?granularity=daily")
    assert r.status_code == 200
    data = r.json()
    assert data["kpis"]["granularity"] == "daily"


def test_weekly_granularity():
    r = client.get(f"{ENDPOINT}?granularity=weekly")
    assert r.status_code == 200
    data = r.json()
    assert data["kpis"]["granularity"] == "weekly"


def test_kpis_fields():
    r = client.get(f"{ENDPOINT}?granularity=daily")
    kpis = r.json()["kpis"]
    for field in ["granularity", "total_spend_1d", "total_orders_1d", "active_campaigns", "open_recommendations"]:
        assert field in kpis, f"Missing KPI field: {field}"


def test_products_present():
    r = client.get(f"{ENDPOINT}?granularity=daily")
    data = r.json()
    assert "products" in data
    assert isinstance(data["products"], list)
    assert len(data["products"]) > 0


def test_product_has_required_fields():
    r = client.get(ENDPOINT)
    products = r.json()["products"]
    assert len(products) > 0
    for field in ["name", "target_cpa", "campaigns_count", "spend_1d", "orders_1d", "cpa_1d", "health"]:
        assert field in products[0], f"Missing product field: {field}"


def test_weekly_vs_daily_same_products():
    """Both granularities return the same set of products."""
    r_d = client.get(f"{ENDPOINT}?granularity=daily")
    r_w = client.get(f"{ENDPOINT}?granularity=weekly")
    names_d = {p["name"] for p in r_d.json()["products"]}
    names_w = {p["name"] for p in r_w.json()["products"]}
    assert names_d == names_w
