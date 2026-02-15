"""Tests for harvest candidates and competitor terms endpoints."""

import pytest
from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)


def test_harvest_candidates_returns_list():
    resp = client.get("/api/v1/harvest-candidates")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


def test_harvest_candidate_fields():
    resp = client.get("/api/v1/harvest-candidates")
    data = resp.json()
    if len(data) > 0:
        item = data[0]
        assert "search_term" in item
        assert "campaign" in item
        assert "orders" in item
        assert "cpa" in item
        assert "suggested_bid" in item
        assert "suggested_match_type" in item
        assert item["suggested_match_type"] == "exact"
        assert item["orders"] >= 2


def test_harvest_candidates_have_good_cpa():
    resp = client.get("/api/v1/harvest-candidates")
    data = resp.json()
    for item in data:
        assert item["cpa"] is not None
        assert item["cpa"] > 0


def test_competitor_terms_returns_list():
    resp = client.get("/api/v1/competitor-terms")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


def test_competitor_terms_fields():
    resp = client.get("/api/v1/competitor-terms")
    data = resp.json()
    if len(data) > 0:
        item = data[0]
        assert "search_term" in item
        assert "impressions" in item
        assert "ctr" in item
        assert "competitive_pressure" in item
        assert item["competitive_pressure"] in ("high", "medium")
