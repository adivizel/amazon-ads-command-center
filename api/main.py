"""
Amazon Ads Command Center — FastAPI Backend v2
Multi-tenant with optional auth (REQUIRE_AUTH env var).
"""

import json
import numpy as np

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional

from . import data_service
from .auth.router import router as auth_router
from .routes.brands import router as brands_router
from .routes.organizations import router as orgs_router


class NumpyEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (np.integer,)):
            return int(obj)
        if isinstance(obj, (np.floating,)):
            if np.isnan(obj) or np.isinf(obj):
                return None
            return float(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super().default(obj)


def _json(data):
    return JSONResponse(content=json.loads(json.dumps(data, cls=NumpyEncoder)))


app = FastAPI(title="Amazon Ads Command Center API", version="2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Multi-tenant routers ─────────────────────────────────────
app.include_router(auth_router)
app.include_router(brands_router)
app.include_router(orgs_router)


# ── Health ────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok"}


# ── 1. Portfolios ────────────────────────────────────────────

@app.get("/api/v1/portfolios")
def portfolios():
    return _json(data_service.get_portfolios())


@app.get("/api/v1/portfolios/summary")
def portfolios_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    compare_start: Optional[str] = None,
    compare_end: Optional[str] = None,
    granularity: str = "daily",
):
    return _json(data_service.get_portfolios_summary(start_date, end_date, compare_start, compare_end, granularity))


# ── 2. Campaigns ─────────────────────────────────────────────

@app.get("/api/v1/campaigns")
def campaigns(
    portfolio: Optional[str] = None,
    product_family: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    compare_start: Optional[str] = None,
    compare_end: Optional[str] = None,
    sort_by: str = "spend",
    sort_dir: str = "desc",
):
    return _json(data_service.get_campaigns(portfolio, start_date, end_date, compare_start, compare_end, sort_by, sort_dir, product_family=product_family))


@app.get("/api/v1/campaigns/{campaign_id}/summary")
def campaign_summary(
    campaign_id: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
):
    result = data_service.get_campaign_summary(campaign_id, start_date, end_date)
    if result is None:
        raise HTTPException(404, f"Campaign '{campaign_id}' not found")
    return _json(result)


# ── 2b. Products (drill-down) ─────────────────────────────────

@app.get("/api/v1/products")
def products(
    portfolio: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
):
    return _json(data_service.get_products(portfolio, start_date, end_date))


# ── 2c. Keywords (drill-down) ────────────────────────────────

@app.get("/api/v1/campaigns/{campaign_id}/keywords")
def campaign_keywords(
    campaign_id: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
):
    result = data_service.get_campaign_keywords(campaign_id, start_date, end_date)
    if result is None:
        raise HTTPException(404, f"Campaign '{campaign_id}' not found")
    return _json(result)


# ── 3. Targeting ─────────────────────────────────────────────

@app.get("/api/v1/targeting")
def targeting(
    portfolio: Optional[str] = None,
    campaign_id: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
):
    return _json(data_service.get_targeting(portfolio, campaign_id, start_date, end_date))


# ── 4. Search Terms ──────────────────────────────────────────

@app.get("/api/v1/search-terms")
def search_terms(
    portfolio: Optional[str] = None,
    campaign_id: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    min_clicks: int = 0,
):
    return _json(data_service.get_search_terms(portfolio, campaign_id, start_date, end_date, min_clicks))


# ── 5. Recommendations ───────────────────────────────────────

@app.get("/api/v1/recommendations")
def recommendations(
    portfolio: Optional[str] = None,
    level: str = "targeting",
    limit: int = 50,
):
    return _json(data_service.get_recommendations(portfolio, level, limit))


# ── 6. Saved Views ───────────────────────────────────────────

@app.get("/api/v1/views")
def list_views():
    return _json(data_service.list_views())


class ViewCreate(BaseModel):
    name: str
    config: dict = {}


@app.post("/api/v1/views")
def create_view(body: ViewCreate):
    return _json(data_service.create_view(body.dict()))


@app.delete("/api/v1/views/{view_id}")
def delete_view(view_id: str):
    if not data_service.delete_view(view_id):
        raise HTTPException(404, f"View '{view_id}' not found")
    return {"ok": True}


# ── 7. Decision Log ──────────────────────────────────────────

# ── 6. Morning Brief ─────────────────────────────────────────

@app.get("/api/v1/morning-brief")
def morning_brief():
    return _json(data_service.get_morning_brief())


class DecisionCreate(BaseModel):
    recommendation_id: str
    decision: str  # 'approved' | 'dismissed'


@app.post("/api/v1/decisions")
def create_decision(body: DecisionCreate):
    if body.decision not in ("approved", "dismissed"):
        raise HTTPException(400, "decision must be 'approved' or 'dismissed'")
    result = data_service.create_decision(body.recommendation_id, body.decision)
    return _json(result)


@app.get("/api/v1/decisions")
def list_decisions(page: int = 1, page_size: int = 50):
    return _json(data_service.get_decisions(page, page_size))


@app.delete("/api/v1/decisions/{decision_id}")
def delete_decision(decision_id: str):
    if not data_service.delete_decision(decision_id):
        raise HTTPException(404, f"Decision '{decision_id}' not found")
    return {"ok": True}
