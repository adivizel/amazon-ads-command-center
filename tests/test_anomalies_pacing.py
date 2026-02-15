"""Tests for anomaly detection and budget pacing endpoints."""
import pytest
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


class TestAnomalies:
    def test_anomalies_endpoint_returns_list(self):
        resp = client.get("/api/v1/anomalies")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, list)

    def test_anomaly_structure(self):
        resp = client.get("/api/v1/anomalies")
        data = resp.json()
        if len(data) > 0:
            item = data[0]
            assert "type" in item
            assert "severity" in item
            assert "campaign" in item
            assert "change_pct" in item
            assert "current_value" in item
            assert "baseline_value" in item
            assert "detected_at" in item

    def test_anomaly_types(self):
        resp = client.get("/api/v1/anomalies")
        data = resp.json()
        valid_types = {"spend_spike", "cpa_jump", "impression_drop"}
        for item in data:
            assert item["type"] in valid_types

    def test_anomaly_severity_values(self):
        resp = client.get("/api/v1/anomalies")
        data = resp.json()
        valid_severities = {"high", "medium", "low"}
        for item in data:
            assert item["severity"] in valid_severities


class TestBudgetPacing:
    def test_budget_pacing_endpoint_returns_list(self):
        resp = client.get("/api/v1/budget-pacing")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, list)

    def test_budget_pacing_structure(self):
        resp = client.get("/api/v1/budget-pacing")
        data = resp.json()
        assert len(data) > 0, "Should have at least one campaign"
        item = data[0]
        assert "campaign" in item
        assert "daily_budget" in item
        assert "spent_today" in item
        assert "pacing_status" in item
        assert "projected_monthly_spend" in item
        assert "projected_daily" in item
        assert "days_remaining_in_month" in item

    def test_pacing_status_values(self):
        resp = client.get("/api/v1/budget-pacing")
        data = resp.json()
        valid_statuses = {"on_track", "underpacing", "overpacing"}
        for item in data:
            assert item["pacing_status"] in valid_statuses

    def test_budget_values_are_numeric(self):
        resp = client.get("/api/v1/budget-pacing")
        data = resp.json()
        for item in data:
            assert isinstance(item["daily_budget"], (int, float))
            assert isinstance(item["spent_today"], (int, float))
            assert isinstance(item["projected_monthly_spend"], (int, float))
            assert isinstance(item["days_remaining_in_month"], int)
