"""Tests for US-001: Rule Engine v2 API integration — recommendations serialization."""
import pytest
import sys
import os

# Add project root to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

REQUIRED_FIELDS = ["action", "confidence_level", "waterfall_agreement", "is_learning", "severity", "time_layer"]
VALID_ACTIONS = {"BID_DOWN", "BID_UP", "NEGATIVE_CANDIDATE", "LEARNING", "STABLE", "MANUAL_REVIEW", "BUDGET_INCREASE", "BUDGET_DECREASE"}
VALID_CONFIDENCE = {"low", "medium", "high"}
VALID_SEVERITY = {"critical", "warning", "opportunity", "info", "stable"}


def test_recommendations_targeting_has_v2_fields():
    """AC1: GET /api/v1/recommendations returns objects with all Rule Engine v2 fields."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=10")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    if len(data) == 0:
        pytest.skip("No targeting recommendations in demo data")
    for rec in data:
        for field in REQUIRED_FIELDS:
            assert field in rec, f"Missing field: {field} in rec for {rec.get('target', '?')}"


def test_recommendations_search_term_has_v2_fields():
    """AC1: search_term level also returns v2 fields."""
    resp = client.get("/api/v1/recommendations?level=search_term&limit=10")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    if len(data) == 0:
        pytest.skip("No search_term recommendations in demo data")
    for rec in data:
        for field in REQUIRED_FIELDS:
            assert field in rec, f"Missing field: {field}"


def test_action_type_serialized_as_uppercase_string():
    """AC2: ActionType enum values are serialized as uppercase strings."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        action = rec["action"]
        assert isinstance(action, str), f"action should be string, got {type(action)}"
        assert action == action.upper(), f"action should be uppercase, got {action}"
        assert action in VALID_ACTIONS, f"Unknown action: {action}"


def test_confidence_level_values():
    """AC3: confidence_level is one of: low, medium, high."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        assert rec["confidence_level"] in VALID_CONFIDENCE, f"Invalid confidence_level: {rec['confidence_level']}"


def test_waterfall_agreement_structure():
    """AC4: waterfall_agreement is a dict with agreeing (0-4), signals, dominant, total."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        wa = rec["waterfall_agreement"]
        if isinstance(wa, int):
            assert 0 <= wa <= 4
        elif isinstance(wa, dict):
            assert "agreeing" in wa, "waterfall_agreement dict should have 'agreeing'"
            assert isinstance(wa["agreeing"], int)
            assert 0 <= wa["agreeing"] <= 4
        else:
            pytest.fail(f"waterfall_agreement should be int or dict, got {type(wa)}")


def test_is_learning_is_boolean():
    """is_learning should be a boolean."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        assert isinstance(rec["is_learning"], bool), f"is_learning should be bool, got {type(rec['is_learning'])}"


def test_severity_values():
    """severity should be a valid string."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        assert rec["severity"] in VALID_SEVERITY, f"Invalid severity: {rec['severity']}"


def test_time_layer_present():
    """time_layer should be a non-empty string."""
    resp = client.get("/api/v1/recommendations?level=targeting&limit=50")
    data = resp.json()
    for rec in data:
        assert isinstance(rec["time_layer"], str) and len(rec["time_layer"]) > 0
