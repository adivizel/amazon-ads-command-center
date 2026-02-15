"""Tests for US-009: Daily vs Weekly granularity toggle on portfolio endpoint."""
import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)


def test_portfolio_default_granularity():
    """Default call returns daily granularity."""
    r = client.get("/api/portfolio")
    assert r.status_code == 200
    data = r.json()
    assert data["kpis"]["granularity"] == "daily"


def test_portfolio_daily_granularity():
    """Explicit daily param works."""
    r = client.get("/api/portfolio?granularity=daily")
    assert r.status_code == 200
    data = r.json()
    assert data["kpis"]["granularity"] == "daily"


def test_portfolio_weekly_granularity():
    """Weekly param returns weekly data."""
    r = client.get("/api/portfolio?granularity=weekly")
    assert r.status_code == 200
    data = r.json()
    assert data["kpis"]["granularity"] == "weekly"


def test_weekly_spend_gte_daily():
    """Weekly spend should be >= daily spend (superset of data)."""
    daily = client.get("/api/portfolio?granularity=daily").json()
    weekly = client.get("/api/portfolio?granularity=weekly").json()
    assert weekly["kpis"]["total_spend_1d"] >= daily["kpis"]["total_spend_1d"]


def test_weekly_orders_gte_daily():
    """Weekly orders should be >= daily orders."""
    daily = client.get("/api/portfolio?granularity=daily").json()
    weekly = client.get("/api/portfolio?granularity=weekly").json()
    assert weekly["kpis"]["total_orders_1d"] >= daily["kpis"]["total_orders_1d"]


def test_portfolio_has_products():
    """Both granularities return products."""
    for g in ["daily", "weekly"]:
        r = client.get(f"/api/portfolio?granularity={g}")
        data = r.json()
        assert "products" in data
        assert len(data["products"]) > 0
