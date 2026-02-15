"""Tests for US-004: Daily vs Weekly aggregation toggle."""
import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)


def test_default_granularity_is_daily():
    r = client.get("/api/v1/portfolios/summary")
    assert r.status_code == 200
    data = r.json()
    assert "time_series" in data
    ts = data["time_series"]
    assert isinstance(ts, list)
    if len(ts) >= 2:
        # daily: consecutive entries should be 1 day apart or at least individual dates
        from datetime import datetime
        d0 = datetime.strptime(ts[0]["period_start"], "%Y-%m-%d")
        d1 = datetime.strptime(ts[1]["period_start"], "%Y-%m-%d")
        assert (d1 - d0).days <= 1  # daily buckets


def test_daily_granularity_explicit():
    r = client.get("/api/v1/portfolios/summary?granularity=daily")
    assert r.status_code == 200
    data = r.json()
    ts = data["time_series"]
    assert isinstance(ts, list)
    assert len(ts) > 0


def test_weekly_granularity():
    r = client.get("/api/v1/portfolios/summary?granularity=weekly")
    assert r.status_code == 200
    data = r.json()
    ts = data["time_series"]
    assert isinstance(ts, list)
    assert len(ts) > 0
    # weekly buckets should be fewer than daily
    r2 = client.get("/api/v1/portfolios/summary?granularity=daily")
    ts_daily = r2.json()["time_series"]
    assert len(ts) <= len(ts_daily)


def test_time_series_entry_fields():
    r = client.get("/api/v1/portfolios/summary?granularity=daily")
    ts = r.json()["time_series"]
    assert len(ts) > 0
    entry = ts[0]
    for field in ["period_start", "sales", "spend", "orders", "acos", "roas"]:
        assert field in entry, f"Missing field: {field}"


def test_weekly_entry_fields():
    r = client.get("/api/v1/portfolios/summary?granularity=weekly")
    ts = r.json()["time_series"]
    assert len(ts) > 0
    entry = ts[0]
    for field in ["period_start", "sales", "spend", "orders", "acos", "roas"]:
        assert field in entry, f"Missing field: {field}"


def test_weekly_period_start_is_monday():
    """Weekly buckets should start on a Monday."""
    from datetime import datetime
    r = client.get("/api/v1/portfolios/summary?granularity=weekly")
    ts = r.json()["time_series"]
    for entry in ts:
        dt = datetime.strptime(entry["period_start"], "%Y-%m-%d")
        assert dt.weekday() == 0, f"{entry['period_start']} is not a Monday"


def test_totals_still_present():
    """Existing totals and portfolios should still be returned."""
    r = client.get("/api/v1/portfolios/summary?granularity=weekly")
    data = r.json()
    assert "totals" in data
    assert "portfolios" in data
