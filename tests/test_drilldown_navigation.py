"""Tests for drill-down navigation flow: Portfolio → Product → Campaign → Keyword."""

import pytest
from fastapi.testclient import TestClient

from api.main import app

client = TestClient(app)


class TestDrillDownFlow:
    """Test the complete drill-down navigation path."""

    def test_portfolio_to_products(self):
        """Portfolio page lists product families that can be clicked."""
        resp = client.get("/api/portfolio")
        assert resp.status_code == 200
        data = resp.json()
        assert "products" in data
        assert len(data["products"]) > 0
        product = data["products"][0]
        assert "name" in product
        # This name is used to navigate to /products/{name}

    def test_product_to_campaigns(self):
        """Product family page shows campaigns filtered by family."""
        # Get a product family name first
        resp = client.get("/api/portfolio")
        family = resp.json()["products"][0]["name"]

        # Filter campaigns by that family (display name maps to short name)
        resp = client.get("/api/v1/campaigns", params={"product_family": family})
        assert resp.status_code == 200
        campaigns = resp.json()
        assert len(campaigns) > 0
        # product_family in campaigns_df uses short names
        short = family.split("(")[0].strip() if "(" in family else family
        for c in campaigns:
            assert c["product_family"] == short
        assert "campaign_id" in campaigns[0]

    def test_campaign_detail_page(self):
        """Campaign detail shows keywords, budget, and KPIs."""
        # Get a campaign ID
        resp = client.get("/api/v1/campaigns")
        campaign_id = resp.json()[0]["campaign_id"]

        # Fetch campaign detail
        resp = client.get(f"/api/campaigns/{campaign_id}")
        assert resp.status_code == 200
        data = resp.json()
        assert "campaign" in data
        assert "keywords" in data
        assert "kpis" in data
        assert "budget" in data
        assert data["campaign"]["campaign_id"] == campaign_id
        assert data["campaign"]["product_family"]  # Must have product family for breadcrumb

    def test_campaign_detail_not_found(self):
        resp = client.get("/api/campaigns/NONEXISTENT_CAMPAIGN")
        assert resp.status_code == 404

    def test_keyword_detail_page(self):
        """Keyword detail shows metrics, bid, CPA, and waterfall signals."""
        # Get a campaign with keywords
        resp = client.get("/api/v1/campaigns")
        campaign_id = resp.json()[0]["campaign_id"]

        resp = client.get(f"/api/campaigns/{campaign_id}")
        data = resp.json()
        if len(data["keywords"]) == 0:
            pytest.skip("No keywords in first campaign")

        keyword = data["keywords"][0]["keyword"]

        # Fetch keyword detail
        resp = client.get(f"/api/keywords/{campaign_id}/{keyword}")
        assert resp.status_code == 200
        kw_data = resp.json()
        assert "keyword" in kw_data
        assert "campaign_id" in kw_data
        assert "waterfall" in kw_data
        # Waterfall should have time-window signals
        wf = kw_data["waterfall"]
        assert isinstance(wf, dict) or isinstance(wf, list)

    def test_keyword_detail_not_found(self):
        resp = client.get("/api/keywords/C0001/NONEXISTENT_KEYWORD_XYZ")
        assert resp.status_code == 404

    def test_campaigns_portfolio_filter_via_url_param(self):
        """Campaigns endpoint accepts portfolio param for URL-based filtering."""
        resp = client.get("/api/v1/campaigns", params={"portfolio": "OKB"})
        assert resp.status_code == 200
        data = resp.json()
        # portfolio param maps to product_family filter
        for c in data:
            assert c["product_family"] == "OKB"

    def test_full_drilldown_path(self):
        """Simulate complete drill-down: portfolio → product → campaign → keyword."""
        # 1. Portfolio
        resp = client.get("/api/portfolio")
        assert resp.status_code == 200
        family = resp.json()["products"][0]["name"]

        # 2. Product → campaigns
        resp = client.get("/api/v1/campaigns", params={"product_family": family})
        assert resp.status_code == 200
        campaigns = resp.json()
        assert len(campaigns) > 0
        cid = campaigns[0]["campaign_id"]

        # 3. Campaign detail → keywords
        resp = client.get(f"/api/campaigns/{cid}")
        assert resp.status_code == 200
        detail = resp.json()
        # Campaign detail uses short product_family name
        short_family = family.split("(")[0].strip() if "(" in family else family
        assert detail["campaign"]["product_family"] == short_family

        # 4. If keywords exist, fetch keyword detail
        if len(detail["keywords"]) > 0:
            kw = detail["keywords"][0]["keyword"]
            resp = client.get(f"/api/keywords/{cid}/{kw}")
            assert resp.status_code == 200
