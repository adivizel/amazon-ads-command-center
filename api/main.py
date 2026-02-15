"""
Amazon Ads Command Center — FastAPI Backend
"""

import json
import math
import numpy as np
import pandas as pd

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, field_validator
from typing import Optional

from . import data_service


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
        if isinstance(obj, (np.bool_,)):
            return bool(obj)
        if isinstance(obj, np.datetime64):
            if np.isnat(obj):
                return None
            return str(obj)
        if isinstance(obj, pd.Timestamp):
            if pd.isna(obj):
                return None
            return obj.isoformat()
        if isinstance(obj, type(pd.NaT)):
            return None
        if isinstance(obj, type(pd.NA)):
            return None
        try:
            if pd.isna(obj):
                return None
        except (TypeError, ValueError):
            pass
        return super().default(obj)


def _sanitize(obj):
    """Recursively replace NaN/Inf with None in parsed JSON-like structures."""
    if isinstance(obj, float):
        if math.isnan(obj) or math.isinf(obj):
            return None
    if isinstance(obj, dict):
        return {k: _sanitize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_sanitize(v) for v in obj]
    return obj


def _json_response(data):
    parsed = json.loads(json.dumps(data, cls=NumpyEncoder, allow_nan=True))
    return JSONResponse(content=_sanitize(parsed))


app = FastAPI(title="Command Center API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request/Response models ───────────────────────────────────

class RecommendationAction(BaseModel):
    reason: str = ""


# ── Endpoints ─────────────────────────────────────────────────

@app.get("/api/portfolio")
def portfolio(granularity: str = Query(default="daily")):
    """Portfolio overview with KPIs and product summaries."""
    try:
        return _json_response(data_service.get_portfolio(granularity=granularity))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/products/{product_family}")
def product_detail(product_family: str):
    """Product detail with campaigns, recommendations, and daily performance."""
    result = data_service.get_product_detail(product_family)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Product family '{product_family}' not found")
    return _json_response(result)


@app.get("/api/campaigns/{campaign_id}")
def campaign_detail(campaign_id: str):
    """Campaign detail with keywords, budget info, and daily performance."""
    result = data_service.get_campaign_detail(campaign_id)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Campaign '{campaign_id}' not found")
    return _json_response(result)


@app.get("/api/keywords/{campaign_id}/{keyword:path}")
def keyword_detail(campaign_id: str, keyword: str):
    """Keyword detail with waterfall analysis."""
    result = data_service.get_keyword_detail(campaign_id, keyword)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Keyword '{keyword}' in campaign '{campaign_id}' not found")
    return _json_response(result)


@app.get("/api/analytics")
def analytics(product_family: str = Query(default="all")):
    """Chart data for analytics dashboard."""
    try:
        return _json_response(data_service.get_analytics(product_family))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/settings")
def get_settings():
    """Current targets configuration."""
    return data_service.get_settings()


@app.put("/api/settings")
def update_settings(data: dict):
    """Update targets configuration."""
    try:
        return data_service.save_settings(data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/recommendations/{rec_id}/approve")
def approve_rec(rec_id: str, body: RecommendationAction = RecommendationAction()):
    """Approve a recommendation."""
    result = data_service.approve_recommendation(rec_id, body.reason)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Recommendation '{rec_id}' not found")
    return result


@app.post("/api/recommendations/{rec_id}/reject")
def reject_rec(rec_id: str, body: RecommendationAction = RecommendationAction()):
    """Reject a recommendation."""
    result = data_service.reject_recommendation(rec_id, body.reason)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Recommendation '{rec_id}' not found")
    return result


@app.get("/api/v1/campaigns")
def list_campaigns(
    start_date: str = Query(default=None),
    end_date: str = Query(default=None),
    portfolio: str = Query(default=None),
    product_family: str = Query(default=None),
    sort_by: str = Query(default="spend"),
    sort_dir: str = Query(default="desc"),
):
    """List campaigns with aggregated metrics, filterable by product family."""
    try:
        return _json_response(data_service.get_campaigns_list(
            start_date=start_date, end_date=end_date,
            portfolio=portfolio, product_family=product_family,
            sort_by=sort_by, sort_dir=sort_dir,
        ))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/products")
def list_products(portfolio: str = Query(default=None)):
    """List product families with aggregated metrics."""
    try:
        return _json_response(data_service.get_products_list(portfolio=portfolio))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/campaigns/{campaign_id}/keywords")
def campaign_keywords(campaign_id: str):
    """Keywords for a specific campaign."""
    result = data_service.get_campaign_detail(campaign_id)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Campaign '{campaign_id}' not found")
    return _json_response({
        "campaign_id": campaign_id,
        "keywords": result.get("keywords", []),
    })


@app.get("/api/v1/negatives")
def get_negatives(portfolio: str = "All", sort_by: str = "spend"):
    return _json_response(data_service.get_negatives(
        portfolio=portfolio if portfolio != "All" else None,
        sort_by=sort_by,
    ))


@app.get("/api/v1/morning-brief")
def morning_brief():
    """Morning brief summary with yesterday metrics, WoW changes, top recs, and alerts."""
    try:
        return _json_response(data_service.get_morning_brief())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/recommendations")
def list_recommendations(
    portfolio: str = Query(default="All"),
    action: str = Query(default="All"),
):
    """List all non-stable recommendations with v2 fields."""
    try:
        return _json_response(data_service.get_recommendations(portfolio, action))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Decision Log ──────────────────────────────────────────

class DecisionCreate(BaseModel):
    recommendation_id: str
    decision: str  # 'approved' | 'dismissed'

    @field_validator("recommendation_id")
    @classmethod
    def recommendation_id_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("recommendation_id must not be empty")
        return v.strip()

    @field_validator("decision")
    @classmethod
    def decision_valid(cls, v: str) -> str:
        if v not in ("approved", "dismissed"):
            raise ValueError("decision must be 'approved' or 'dismissed'")
        return v


@app.post("/api/v1/decisions")
def create_decision(body: DecisionCreate):
    result = data_service.create_decision(body.recommendation_id, body.decision)
    return _json_response(result)


@app.get("/api/v1/decisions")
def list_decisions(page: int = 1, page_size: int = 50, filter: str = "all"):
    return _json_response(data_service.get_decisions(page, page_size, filter))


@app.delete("/api/v1/decisions/{decision_id}")
def delete_decision(decision_id: str):
    if not data_service.delete_decision(decision_id):
        raise HTTPException(404, f"Decision '{decision_id}' not found")
    return {"ok": True}


@app.get("/api/v1/anomalies")
def get_anomalies():
    return _json_response(data_service.get_anomalies())


@app.get("/api/v1/budget-pacing")
def get_budget_pacing():
    return _json_response(data_service.get_budget_pacing())


@app.get("/api/v1/harvest-candidates")
def harvest_candidates():
    return _json_response(data_service.get_harvest_candidates())


@app.get("/api/v1/competitor-terms")
def competitor_terms():
    return _json_response(data_service.get_competitor_terms())


@app.get("/api/health")
def health():
    return {"status": "ok"}
