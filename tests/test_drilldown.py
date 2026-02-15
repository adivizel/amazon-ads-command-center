"""Tests for drill-down endpoints: products, keywords, campaign filtering."""

import pytest
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


class TestProductsEndpoint:
    def test_get_all_products(self):
        resp = client.get("/api/v1/products")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, list)
        assert len(data) > 0
        first = data[0]
        for key in ("product_family", "sales", "spend", "orders", "acos", "cpa"):
            assert key in first, f"Missing key: {key}"

    def test_get_products_with_portfolio_filter(self):
        resp = client.get("/api/v1/products", params={"portfolio": "OKB"})
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 1
        assert data[0]["product_family"] == "OKB"
        assert data[0]["sales"] > 0

    def test_get_products_unknown_portfolio(self):
        resp = client.get("/api/v1/products", params={"portfolio": "NONEXISTENT"})
        assert resp.status_code == 200
        data = resp.json()
        assert data == []


class TestCampaignKeywordsEndpoint:
    def test_get_keywords(self):
        resp = client.get("/api/v1/campaigns/C0001/keywords")
        assert resp.status_code == 200
        data = resp.json()
        assert data["campaign_id"] == "C0001"
        assert "keywords" in data
        assert len(data["keywords"]) > 0
        kw = data["keywords"][0]
        for key in ("keyword", "match_type", "bid"):
            assert key in kw, f"Missing key: {key}"
        # Keywords may have _7d suffixed fields
        assert "spend_7d" in kw or "spend" in kw, "Missing spend field"

    def test_get_keywords_not_found(self):
        resp = client.get("/api/v1/campaigns/NONEXISTENT/keywords")
        assert resp.status_code == 404


class TestCampaignsProductFamilyFilter:
    def test_filter_by_product_family(self):
        resp = client.get("/api/v1/campaigns", params={"product_family": "OKB"})
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) > 0
        for c in data:
            assert c["product_family"] == "OKB"

    def test_filter_by_unknown_product_family(self):
        resp = client.get("/api/v1/campaigns", params={"product_family": "NONEXISTENT"})
        assert resp.status_code == 200
        data = resp.json()
        assert data == []
