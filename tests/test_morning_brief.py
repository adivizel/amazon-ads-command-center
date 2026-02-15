"""Tests for GET /api/v1/morning-brief endpoint."""
import pytest
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


def test_morning_brief_returns_200():
    resp = client.get("/api/v1/morning-brief")
    assert resp.status_code == 200


def test_morning_brief_yesterday_metrics():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    assert "yesterday" in data
    for key in ("sales", "spend", "acos", "orders", "roas"):
        assert key in data["yesterday"], f"Missing {key} in yesterday"


def test_morning_brief_last_week_metrics():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    assert "last_week" in data
    for key in ("sales", "spend", "acos", "orders", "roas"):
        assert key in data["last_week"], f"Missing {key} in last_week"


def test_morning_brief_wow_change():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    assert "wow_change" in data
    for key in ("sales", "spend", "acos", "orders", "roas"):
        assert key in data["wow_change"], f"Missing {key} in wow_change"


def test_morning_brief_top_recommendations():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    assert "top_recommendations" in data
    assert isinstance(data["top_recommendations"], list)
    assert len(data["top_recommendations"]) <= 5


def test_morning_brief_alerts():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    assert "alerts" in data
    alerts = data["alerts"]
    assert "campaigns_over_cpa" in alerts
    assert "negative_candidates_count" in alerts
    assert isinstance(alerts["campaigns_over_cpa"], int)
    assert isinstance(alerts["negative_candidates_count"], int)


def test_morning_brief_alerts_top_performing_keywords():
    resp = client.get("/api/v1/morning-brief")
    data = resp.json()
    keywords = data["alerts"].get("top_performing_keywords", [])
    assert isinstance(keywords, list)
    for kw in keywords:
        assert "keyword" in kw
        assert "sales" in kw
