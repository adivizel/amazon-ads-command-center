"""Tests for US-017: Code quality — NumpyEncoder edge cases and decision validation."""
import json
import numpy as np
import pandas as pd
import pytest

from api.main import NumpyEncoder, _sanitize, app
from fastapi.testclient import TestClient

client = TestClient(app)


class TestNumpyEncoder:
    """NumpyEncoder should handle all numpy/pandas edge cases."""

    def _encode(self, obj):
        return _sanitize(json.loads(json.dumps(obj, cls=NumpyEncoder, allow_nan=True)))

    def test_numpy_int(self):
        assert self._encode(np.int64(42)) == 42

    def test_numpy_float(self):
        assert self._encode(np.float64(3.14)) == pytest.approx(3.14)

    def test_numpy_nan(self):
        assert self._encode(np.float64("nan")) is None

    def test_numpy_inf(self):
        assert self._encode(np.float64("inf")) is None

    def test_numpy_bool(self):
        assert self._encode(np.bool_(True)) is True

    def test_numpy_array(self):
        assert self._encode(np.array([1, 2, 3])) == [1, 2, 3]

    def test_numpy_nat(self):
        assert self._encode(np.datetime64("NaT")) is None

    def test_numpy_datetime(self):
        result = self._encode(np.datetime64("2024-01-15"))
        assert "2024-01-15" in result

    def test_pandas_nat(self):
        assert self._encode(pd.NaT) is None

    def test_pandas_na(self):
        assert self._encode(pd.NA) is None

    def test_pandas_timestamp(self):
        result = self._encode(pd.Timestamp("2024-01-15 10:00:00"))
        assert "2024-01-15" in result

    def test_pandas_timestamp_nat(self):
        assert self._encode(pd.Timestamp("NaT")) is None

    def test_nested_structure(self):
        data = {
            "value": np.float64(1.5),
            "count": np.int64(10),
            "missing": np.float64("nan"),
            "arr": np.array([1, 2]),
        }
        result = self._encode(data)
        assert result == {"value": 1.5, "count": 10, "missing": None, "arr": [1, 2]}


class TestDecisionValidation:
    """POST /api/v1/decisions should validate required fields."""

    def test_valid_decision(self):
        resp = client.post("/api/v1/decisions", json={
            "recommendation_id": "test-123",
            "decision": "approved",
        })
        assert resp.status_code == 200

    def test_invalid_decision_value(self):
        resp = client.post("/api/v1/decisions", json={
            "recommendation_id": "test-123",
            "decision": "invalid",
        })
        assert resp.status_code == 422

    def test_empty_recommendation_id(self):
        resp = client.post("/api/v1/decisions", json={
            "recommendation_id": "",
            "decision": "approved",
        })
        assert resp.status_code == 422

    def test_whitespace_recommendation_id(self):
        resp = client.post("/api/v1/decisions", json={
            "recommendation_id": "   ",
            "decision": "approved",
        })
        assert resp.status_code == 422

    def test_missing_fields(self):
        resp = client.post("/api/v1/decisions", json={})
        assert resp.status_code == 422

    def test_missing_decision(self):
        resp = client.post("/api/v1/decisions", json={
            "recommendation_id": "test-123",
        })
        assert resp.status_code == 422
