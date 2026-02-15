"""
Data service v2: loads CSVs, computes all metrics via pandas.
No dependency on engine module.
"""

import json
import time
from pathlib import Path
from typing import Any, Dict, List, Optional
from datetime import datetime, timedelta

import pandas as pd
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "demo"
VIEWS_PATH = BASE_DIR / "api" / "saved_views.json"

# ── In-memory cache ──────────────────────────────────────────
_cache: Dict[str, Any] = {}
_loaded = False


def _ensure():
    global _cache, _loaded
    if _loaded:
        return
    st = pd.read_csv(DATA_DIR / "search_terms_daily.csv", parse_dates=["date"])
    camps = pd.read_csv(DATA_DIR / "campaigns.csv")
    pf = pd.read_csv(DATA_DIR / "product_families.csv")
    # build target map: product_family -> {target_cpa, target_acos}
    targets = {}
    for _, r in pf.iterrows():
        targets[r["product_family"]] = {
            "target_cpa": float(r["target_cpa"]),
            "target_acos": float(r["target_acos"]),
        }
    _cache["st"] = st
    _cache["camps"] = camps
    _cache["pf"] = pf
    _cache["targets"] = targets
    _cache["today"] = st["date"].max()
    _loaded = True


def _target_acos(pf_name: str) -> float:
    return _cache["targets"].get(pf_name, {}).get("target_acos", 25.0)


def _target_cpa(pf_name: str) -> float:
    return _cache["targets"].get(pf_name, {}).get("target_cpa", 10.0)


def _default_dates(start_date: Optional[str], end_date: Optional[str]):
    _ensure()
    today = _cache["today"]
    if end_date:
        ed = pd.Timestamp(end_date)
    else:
        ed = today
    if start_date:
        sd = pd.Timestamp(start_date)
    else:
        sd = ed - timedelta(days=6)
    return sd, ed


def _agg(df: pd.DataFrame) -> dict:
    """Aggregate a search_terms df into standard metrics."""
    spend = float(df["spend"].sum())
    clicks = int(df["clicks"].sum())
    impressions = int(df["impressions"].sum())
    orders = int(df["orders"].sum())
    sales = float(df["sales"].sum())
    acos = round(spend / sales * 100, 2) if sales > 0 else None
    roas = round(sales / spend, 2) if spend > 0 else None
    ctr = round(clicks / impressions * 100, 2) if impressions > 0 else None
    cvr = round(orders / clicks * 100, 2) if clicks > 0 else None
    cpc = round(spend / clicks, 2) if clicks > 0 else None
    return {
        "spend": round(spend, 2),
        "clicks": clicks,
        "impressions": impressions,
        "orders": orders,
        "sales": round(sales, 2),
        "acos": acos,
        "roas": roas,
        "ctr": ctr,
        "cvr": cvr,
        "cpc": cpc,
    }


def _with_compare(current: dict, prev: Optional[dict]) -> dict:
    """Add prev_ and _change_pct fields if prev is provided."""
    if prev is None:
        return current
    result = dict(current)
    for k in ["spend", "clicks", "impressions", "orders", "sales", "acos", "roas", "ctr", "cvr", "cpc"]:
        pv = prev.get(k)
        result[f"prev_{k}"] = pv
        cv = current.get(k)
        if cv is not None and pv is not None and pv != 0:
            result[f"{k}_change_pct"] = round((cv - pv) / abs(pv) * 100, 2)
        else:
            result[f"{k}_change_pct"] = None
    return result


# ── Portfolios ───────────────────────────────────────────────

def get_portfolios():
    _ensure()
    return list(_cache["targets"].keys())


def _build_time_series(period: pd.DataFrame, granularity: str) -> list:
    """Build time_series buckets from a period dataframe, grouped by day or ISO week."""
    if period.empty:
        return []
    if granularity == "weekly":
        period = period.copy()
        period["_week"] = period["date"].dt.isocalendar().week.astype(int)
        period["_year"] = period["date"].dt.isocalendar().year.astype(int)
        # week_start = Monday of that ISO week
        period["_period_start"] = period["date"] - pd.to_timedelta(period["date"].dt.weekday, unit="D")
        grouped = period.groupby("_period_start")
    else:
        grouped = period.groupby("date")

    buckets = []
    for key, grp in sorted(grouped):
        spend = float(grp["spend"].sum())
        sales = float(grp["sales"].sum())
        orders = int(grp["orders"].sum())
        acos = round(spend / sales * 100, 2) if sales > 0 else None
        roas = round(sales / spend, 2) if spend > 0 else None
        buckets.append({
            "period_start": pd.Timestamp(key).strftime("%Y-%m-%d"),
            "sales": round(sales, 2),
            "spend": round(spend, 2),
            "orders": orders,
            "acos": acos,
            "roas": roas,
        })
    return buckets


def get_portfolios_summary(start_date, end_date, compare_start, compare_end, granularity="daily"):
    _ensure()
    st = _cache["st"]
    sd, ed = _default_dates(start_date, end_date)
    period = st[(st["date"] >= sd) & (st["date"] <= ed)]

    have_compare = compare_start and compare_end
    if have_compare:
        csd, ced = pd.Timestamp(compare_start), pd.Timestamp(compare_end)
        prev_period = st[(st["date"] >= csd) & (st["date"] <= ced)]
    else:
        prev_period = None

    portfolios = []
    for pf_name in _cache["targets"]:
        cur = _agg(period[period["product_family"] == pf_name])
        prev = _agg(prev_period[prev_period["product_family"] == pf_name]) if prev_period is not None else None
        entry = {"name": pf_name, **_with_compare(cur, prev)}
        portfolios.append(entry)

    total_cur = _agg(period)
    total_prev = _agg(prev_period) if prev_period is not None else None
    totals = _with_compare(total_cur, total_prev)

    time_series = _build_time_series(period, granularity)

    return {"portfolios": portfolios, "totals": totals, "time_series": time_series}


# ── Campaigns ────────────────────────────────────────────────

def get_campaigns(portfolio, start_date, end_date, compare_start, compare_end, sort_by, sort_dir, product_family=None):
    _ensure()
    st = _cache["st"]
    camps = _cache["camps"]
    sd, ed = _default_dates(start_date, end_date)

    period = st[(st["date"] >= sd) & (st["date"] <= ed)]
    have_compare = compare_start and compare_end
    if have_compare:
        csd, ced = pd.Timestamp(compare_start), pd.Timestamp(compare_end)
        prev_period = st[(st["date"] >= csd) & (st["date"] <= ced)]

    if portfolio:
        camps = camps[camps["product_family"] == portfolio]
    if product_family:
        camps = camps[camps["product_family"] == product_family]

    results = []
    for _, c in camps.iterrows():
        cid = c["campaign_id"]
        cur = _agg(period[period["campaign_id"] == cid])
        prev = _agg(prev_period[prev_period["campaign_id"] == cid]) if have_compare else None
        entry = {
            "campaign_id": cid,
            "campaign_name": c["campaign_name"],
            "product_family": c["product_family"],
            "campaign_type": c["campaign_type"],
            "match_type": c["match_type"],
            "status": c["status"],
            "daily_budget": float(c["daily_budget"]),
            **_with_compare(cur, prev),
        }
        results.append(entry)

    # Sort
    sort_key = sort_by or "spend"
    reverse = (sort_dir or "desc") == "desc"
    results.sort(key=lambda x: x.get(sort_key) or 0, reverse=reverse)
    return results


def get_campaign_summary(campaign_id, start_date, end_date):
    _ensure()
    st = _cache["st"]
    camps = _cache["camps"]
    sd, ed = _default_dates(start_date, end_date)

    camp_row = camps[camps["campaign_id"] == campaign_id]
    if camp_row.empty:
        return None
    camp = camp_row.iloc[0]

    cst = st[(st["campaign_id"] == campaign_id) & (st["date"] >= sd) & (st["date"] <= ed)]
    metrics = _agg(cst)

    daily = cst.groupby("date").agg(
        spend=("spend", "sum"), clicks=("clicks", "sum"), impressions=("impressions", "sum"),
        orders=("orders", "sum"), sales=("sales", "sum")
    ).reset_index()
    daily["date"] = daily["date"].dt.strftime("%Y-%m-%d")
    daily = daily.round(2).to_dict(orient="records")

    return {
        "campaign_id": campaign_id,
        "campaign_name": camp["campaign_name"],
        "product_family": camp["product_family"],
        "campaign_type": camp["campaign_type"],
        "match_type": camp["match_type"],
        "status": camp["status"],
        "daily_budget": float(camp["daily_budget"]),
        **metrics,
        "daily": daily,
    }


# ── Products (drill-down) ─────────────────────────────────────

def get_products(portfolio=None, start_date=None, end_date=None):
    """Return product families with aggregated metrics, optionally filtered by portfolio."""
    _ensure()
    st = _cache["st"]
    sd, ed = _default_dates(start_date, end_date)
    period = st[(st["date"] >= sd) & (st["date"] <= ed)]

    # portfolio param filters by product_family (portfolio == product_family in this data model)
    pf_names = list(_cache["targets"].keys())
    if portfolio:
        pf_names = [p for p in pf_names if p == portfolio]

    results = []
    for pf_name in pf_names:
        pf_data = period[period["product_family"] == pf_name]
        metrics = _agg(pf_data)
        cpa = round(metrics["spend"] / metrics["orders"], 2) if metrics["orders"] > 0 else None
        target = _cache["targets"].get(pf_name, {})
        results.append({
            "product_family": pf_name,
            **metrics,
            "cpa": cpa,
            "target_cpa": target.get("target_cpa"),
            "target_acos": target.get("target_acos"),
        })

    results.sort(key=lambda x: x.get("sales") or 0, reverse=True)
    return results


# ── Keywords (drill-down) ────────────────────────────────────

def get_campaign_keywords(campaign_id, start_date=None, end_date=None):
    """Return keyword-level metrics for a specific campaign."""
    _ensure()
    st = _cache["st"]
    camps = _cache["camps"]

    camp_row = camps[camps["campaign_id"] == campaign_id]
    if camp_row.empty:
        return None
    camp = camp_row.iloc[0]
    pf_name = camp["product_family"]

    sd, ed = _default_dates(start_date, end_date)
    cst = st[(st["campaign_id"] == campaign_id) & (st["date"] >= sd) & (st["date"] <= ed)]

    groups = cst.groupby(["keyword", "match_type"])
    results = []
    for (kw, mt), grp in groups:
        metrics = _agg(grp)
        cpa = round(metrics["spend"] / metrics["orders"], 2) if metrics["orders"] > 0 else None
        # Get latest bid
        latest = grp.sort_values("date").iloc[-1]
        results.append({
            "keyword": kw,
            "match_type": mt,
            "bid": float(latest["bid"]) if "bid" in latest.index else None,
            **metrics,
            "cpa": cpa,
            "target_cpa": _target_cpa(pf_name),
        })

    results.sort(key=lambda x: x.get("spend") or 0, reverse=True)
    return {
        "campaign_id": campaign_id,
        "campaign_name": camp["campaign_name"],
        "product_family": pf_name,
        "keywords": results,
    }


# ── Targeting ────────────────────────────────────────────────

def get_targeting(portfolio, campaign_id, start_date, end_date):
    _ensure()
    st = _cache["st"]
    today = _cache["today"]
    sd, ed = _default_dates(start_date, end_date)

    df = st.copy()
    if portfolio:
        df = df[df["product_family"] == portfolio]
    if campaign_id:
        df = df[df["campaign_id"] == campaign_id]

    # Group by keyword + match_type + campaign
    groups = df.groupby(["keyword", "match_type", "campaign_name", "product_family"])

    results = []
    for (kw, mt, cname, pf), grp in groups:
        target_acos = _target_acos(pf)

        def make_bucket(subset):
            c = int(subset["clicks"].sum())
            s = round(float(subset["spend"].sum()), 2)
            o = int(subset["orders"].sum())
            sl = round(float(subset["sales"].sum()), 2)
            imp = int(subset["impressions"].sum())
            acos = round(s / sl * 100, 2) if sl > 0 else None
            return {"clicks": c, "spend": s, "orders": o, "sales": sl, "acos": acos, "impressions": imp}

        d1 = grp[grp["date"] >= today]
        d7 = grp[grp["date"] >= today - timedelta(days=6)]
        d30 = grp[grp["date"] >= today - timedelta(days=29)]

        b1 = make_bucket(d1)
        b7 = make_bucket(d7)
        b30 = make_bucket(d30)
        blife = make_bucket(grp)

        # Flag logic
        flag = "ok"
        if b1["clicks"] >= 2 and b1["orders"] == 0:
            flag = "danger"
        elif b7["acos"] is not None and b7["acos"] > target_acos * 1.2:
            flag = "warning"

        # Bid
        current_bid = round(float(grp["bid"].iloc[-1]), 2) if "bid" in grp.columns and len(grp) > 0 else 0.0
        suggested_bid = current_bid

        # Recommendation
        rec = "none"
        rec_reason = ""

        if blife["clicks"] >= 4 and blife["spend"] >= 7 and blife["orders"] == 0:
            rec = "add_negative"
            rec_reason = f"{blife['clicks']} clicks, ${blife['spend']} spend, 0 orders lifetime"
            flag = "danger"
        elif flag == "danger":
            rec = "reduce_bid"
            change = min(0.05, current_bid * 0.1) if current_bid > 0 else 0.02
            suggested_bid = round(max(0.02, current_bid - change), 2)
            rec_reason = f"Yesterday: {b1['clicks']} clicks, 0 orders"
        elif flag == "warning" and b30["acos"] is not None and b30["acos"] > target_acos:
            rec = "reduce_bid"
            change = min(0.05, 0.02)
            suggested_bid = round(max(0.02, current_bid - change), 2)
            rec_reason = f"7d ACoS {b7['acos']}% > target {target_acos}%"
        elif b30["orders"] > 0 and b30["acos"] is not None and b30["acos"] < target_acos * 0.7:
            rec = "increase_bid"
            change = min(0.05, 0.02)
            suggested_bid = round(current_bid + change, 2)
            rec_reason = f"30d ACoS {b30['acos']}% well below target {target_acos}%"

        results.append({
            "keyword": kw,
            "match_type": mt,
            "campaign_name": cname,
            "product_family": pf,
            "day1": b1,
            "day7": b7,
            "day30": b30,
            "lifetime": blife,
            "flag": flag,
            "recommendation": rec,
            "recommendation_reason": rec_reason,
            "current_bid": current_bid,
            "suggested_bid": suggested_bid,
        })

    return results


# ── Search Terms ─────────────────────────────────────────────

def get_search_terms(portfolio, campaign_id, start_date, end_date, min_clicks):
    _ensure()
    st = _cache["st"]
    sd, ed = _default_dates(start_date, end_date)

    df = st[(st["date"] >= sd) & (st["date"] <= ed)]
    if portfolio:
        df = df[df["product_family"] == portfolio]
    if campaign_id:
        df = df[df["campaign_id"] == campaign_id]

    # Also compute lifetime for negative analysis
    full = st.copy()
    if portfolio:
        full = full[full["product_family"] == portfolio]
    if campaign_id:
        full = full[full["campaign_id"] == campaign_id]

    lifetime = full.groupby(["search_term", "keyword", "match_type", "campaign_name", "product_family"]).agg(
        lt_clicks=("clicks", "sum"), lt_spend=("spend", "sum"), lt_orders=("orders", "sum"), lt_sales=("sales", "sum")
    ).reset_index()

    period = df.groupby(["search_term", "keyword", "match_type", "campaign_name", "product_family"]).agg(
        clicks=("clicks", "sum"), impressions=("impressions", "sum"), spend=("spend", "sum"),
        orders=("orders", "sum"), sales=("sales", "sum")
    ).reset_index()

    merged = period.merge(lifetime, on=["search_term", "keyword", "match_type", "campaign_name", "product_family"], how="left")

    mc = min_clicks or 0
    merged = merged[merged["clicks"] >= mc]

    results = []
    for _, r in merged.iterrows():
        pf = r["product_family"]
        target = _target_acos(pf)
        spend = float(r["spend"])
        clicks = int(r["clicks"])
        impressions = int(r["impressions"])
        orders = int(r["orders"])
        sales = float(r["sales"])
        acos = round(spend / sales * 100, 2) if sales > 0 else None
        ctr = round(clicks / impressions * 100, 2) if impressions > 0 else None
        cvr = round(orders / clicks * 100, 2) if clicks > 0 else None

        lt_clicks = int(r["lt_clicks"])
        lt_spend = float(r["lt_spend"])
        lt_orders = int(r["lt_orders"])
        lt_sales = float(r["lt_sales"])
        lt_acos = round(lt_spend / lt_sales * 100, 2) if lt_sales > 0 else None

        is_neg = False
        neg_reason = None
        if lt_clicks >= 4 and lt_spend >= 7 and lt_orders == 0:
            is_neg = True
            neg_reason = f"{lt_clicks} clicks, ${round(lt_spend,2)} spend, 0 orders lifetime"
        elif lt_acos is not None and lt_acos > target * 2:
            is_neg = True
            neg_reason = f"Lifetime ACoS {lt_acos}% > 2x target {target}%"

        if orders > 0 and acos is not None:
            perf = "profitable" if acos <= target else "unprofitable"
            if abs(acos - target) < 3:
                perf = "break_even"
        elif orders == 0 and clicks > 0:
            perf = "no_data"
        else:
            perf = "no_data"

        results.append({
            "search_term": r["search_term"],
            "keyword": r["keyword"],
            "match_type": r["match_type"],
            "campaign_name": r["campaign_name"],
            "product_family": pf,
            "clicks": clicks,
            "impressions": impressions,
            "spend": round(spend, 2),
            "orders": orders,
            "sales": round(sales, 2),
            "acos": acos,
            "ctr": ctr,
            "cvr": cvr,
            "is_negative_candidate": is_neg,
            "negative_reason": neg_reason,
            "performance": perf,
        })

    return results


# ── Recommendations ──────────────────────────────────────────

# Action type mapping from simple names to Rule Engine v2 ActionType strings
_ACTION_TYPE_MAP = {
    "add_negative": "NEGATIVE_CANDIDATE",
    "reduce_bid": "BID_DOWN",
    "increase_bid": "BID_UP",
}

# Priority to confidence level mapping
_PRIORITY_CONFIDENCE_MAP = {
    "high": "high",
    "medium": "medium",
    "low": "low",
}

# Priority to severity mapping
_PRIORITY_SEVERITY_MAP = {
    "high": "critical",
    "medium": "warning",
    "low": "info",
}


def _compute_waterfall_agreement(metrics: dict, action_type: str) -> int:
    """Compute how many waterfall layers (1d, 7d, 30d, lifetime) agree on the action."""
    if not isinstance(metrics, dict):
        return 1

    layers = []
    for key in ["day1", "day7", "day30", "lifetime"]:
        bucket = metrics.get(key)
        if bucket and isinstance(bucket, dict):
            layers.append(bucket)

    if not layers:
        # For search_term level recs, metrics is {clicks, spend, orders}
        return 2 if action_type == "NEGATIVE_CANDIDATE" else 1

    agreement = 0
    for bucket in layers:
        clicks = bucket.get("clicks", 0)
        orders = bucket.get("orders", 0)
        spend = bucket.get("spend", 0)
        acos = bucket.get("acos")

        if clicks < 2 and spend < 1:
            continue  # no data

        if action_type == "NEGATIVE_CANDIDATE":
            if orders == 0 and clicks >= 2:
                agreement += 1
        elif action_type == "BID_DOWN":
            if acos is not None and acos > 0:
                agreement += 1
        elif action_type == "BID_UP":
            if acos is not None:
                agreement += 1

    return min(agreement, 4)


def _determine_time_layer(metrics: dict) -> str:
    """Determine the primary time layer for this recommendation."""
    if not isinstance(metrics, dict):
        return "7d"
    if "lifetime" in metrics:
        return "lifetime"
    return "7d"


def _enrich_recommendation(rec: dict) -> dict:
    """Add Rule Engine v2 fields to a recommendation dict."""
    raw_type = rec.get("type", "")
    action = _ACTION_TYPE_MAP.get(raw_type, "MANUAL_REVIEW")
    priority = rec.get("priority", "medium")
    confidence_level = _PRIORITY_CONFIDENCE_MAP.get(priority, "medium")
    severity = _PRIORITY_SEVERITY_MAP.get(priority, "warning")
    metrics = rec.get("metrics", {})
    waterfall_agreement = _compute_waterfall_agreement(metrics, action)
    is_learning = False
    time_layer = _determine_time_layer(metrics)

    # Override confidence based on waterfall agreement
    if waterfall_agreement >= 4:
        confidence_level = "high"
    elif waterfall_agreement >= 2:
        confidence_level = "medium"
    else:
        confidence_level = "low"

    rec["action"] = action
    rec["confidence_level"] = confidence_level
    rec["waterfall_agreement"] = waterfall_agreement
    rec["is_learning"] = is_learning
    rec["severity"] = severity
    rec["time_layer"] = time_layer
    return rec


def get_recommendations(portfolio, level, limit):
    _ensure()
    limit = limit or 50

    if level == "search_term":
        items = get_search_terms(portfolio, None, None, None, 1)
        recs = []
        for it in items:
            if it["is_negative_candidate"]:
                recs.append({
                    "type": "add_negative",
                    "target": it["search_term"],
                    "campaign": it["campaign_name"],
                    "product_family": it["product_family"],
                    "reason": it["negative_reason"],
                    "metrics": {"clicks": it["clicks"], "spend": it["spend"], "orders": it["orders"]},
                    "current_value": None,
                    "suggested_value": None,
                    "impact_estimate": f"Save ~${round(it['spend'] / 7, 2)}/day" if it["spend"] > 0 else None,
                    "priority": "high" if it["spend"] >= 14 else "medium",
                })
        recs.sort(key=lambda x: x["metrics"]["spend"], reverse=True)
        recs = recs[:limit]
        return [_enrich_recommendation(r) for r in recs]
    else:
        # targeting level
        items = get_targeting(portfolio, None, None, None)
        recs = []
        for it in items:
            if it["recommendation"] == "none":
                continue
            prio = "high" if it["flag"] == "danger" else ("medium" if it["flag"] == "warning" else "low")
            daily_spend = it["day7"]["spend"] / 7 if it["day7"]["spend"] > 0 else 0

            # Detect learning mode: less than 100 lifetime clicks
            lt_clicks = it["lifetime"]["clicks"] if "lifetime" in it else 0
            is_learning_kw = lt_clicks < 100

            rec = {
                "type": it["recommendation"],
                "target": it["keyword"],
                "campaign": it["campaign_name"],
                "product_family": it["product_family"],
                "reason": it["recommendation_reason"],
                "metrics": {
                    "day1": it["day1"],
                    "day7": it["day7"],
                    "day30": it["day30"],
                    "lifetime": it["lifetime"],
                },
                "current_value": it["current_bid"],
                "suggested_value": it["suggested_bid"],
                "impact_estimate": f"Save ~${round(daily_spend * 0.2, 2)}/day" if it["recommendation"] == "reduce_bid" else None,
                "priority": prio,
            }
            enriched = _enrich_recommendation(rec)

            # Override is_learning for targeting-level recs
            if is_learning_kw:
                enriched["is_learning"] = True
                if enriched["action"] not in ("NEGATIVE_CANDIDATE",):
                    enriched["action"] = "LEARNING"
                    enriched["severity"] = "info"

            recs.append(enriched)
        recs.sort(key=lambda x: {"high": 0, "medium": 1, "low": 2}[x.get("priority", "low")])
        return recs[:limit]


# ── Saved Views ──────────────────────────────────────────────

def _load_views() -> List[dict]:
    if VIEWS_PATH.exists():
        with open(VIEWS_PATH) as f:
            return json.load(f)
    return []


def _save_views(views: List[dict]):
    with open(VIEWS_PATH, "w") as f:
        json.dump(views, f, indent=2)


def list_views():
    return _load_views()


def create_view(data: dict) -> dict:
    views = _load_views()
    vid = f"view-{int(time.time() * 1000)}"
    entry = {"id": vid, **data}
    views.append(entry)
    _save_views(views)
    return entry


def delete_view(view_id: str) -> bool:
    views = _load_views()
    new = [v for v in views if v.get("id") != view_id]
    if len(new) == len(views):
        return False
    _save_views(new)
    return True


# ── Decision Log ─────────────────────────────────────────────

_decision_log: List[dict] = []
_decision_counter = 0


def create_decision(recommendation_id: str, decision: str) -> dict:
    """Create a decision record from a recommendation."""
    global _decision_counter
    _ensure()

    # Try to find the recommendation to snapshot it
    all_recs = get_recommendations(portfolio=None, level="targeting", limit=500)
    snapshot = None
    for rec in all_recs:
        rid = rec.get("id", rec.get("keyword", ""))
        if str(rid) == str(recommendation_id):
            snapshot = rec
            break

    if snapshot is None:
        snapshot = {"id": recommendation_id, "note": "recommendation not found"}

    _decision_counter += 1
    entry = {
        "id": f"dec-{_decision_counter}",
        "recommendation_id": recommendation_id,
        "keyword": snapshot.get("keyword", ""),
        "campaign": snapshot.get("campaign", ""),
        "action": snapshot.get("action", ""),
        "decision": decision,
        "decided_at": datetime.utcnow().isoformat() + "Z",
        "recommendation_snapshot": snapshot,
    }
    _decision_log.append(entry)
    return entry


def get_decisions(page: int = 1, page_size: int = 50) -> dict:
    """Return paginated decision history sorted by decided_at desc."""
    sorted_log = sorted(_decision_log, key=lambda x: x["decided_at"], reverse=True)
    total = len(sorted_log)
    start = (page - 1) * page_size
    end = start + page_size
    return {
        "decisions": sorted_log[start:end],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


def delete_decision(decision_id: str) -> bool:
    """Remove a decision by id. Returns True if found and removed."""
    global _decision_log
    before = len(_decision_log)
    _decision_log = [d for d in _decision_log if d["id"] != decision_id]
    return len(_decision_log) < before


# ── Morning Brief ────────────────────────────────────────────

def get_morning_brief() -> dict:
    """Return yesterday metrics, week-over-week changes, top recommendations, and alerts."""
    _ensure()
    st = _cache["st"]
    today = _cache["today"]

    # Yesterday
    yesterday = today - timedelta(days=1)
    yesterday_df = st[st["date"] == yesterday]
    yesterday_metrics = _agg(yesterday_df)

    # This week: today-7d to today-1d
    this_week_start = today - timedelta(days=7)
    this_week_end = today - timedelta(days=1)
    this_week_df = st[(st["date"] >= this_week_start) & (st["date"] <= this_week_end)]
    this_week_metrics = _agg(this_week_df)

    # Previous week: today-14d to today-8d
    prev_week_start = today - timedelta(days=14)
    prev_week_end = today - timedelta(days=8)
    prev_week_df = st[(st["date"] >= prev_week_start) & (st["date"] <= prev_week_end)]
    prev_week_metrics = _agg(prev_week_df)

    # Week-over-week change percentages
    wow_change = {}
    for k in ["sales", "spend", "acos", "orders", "roas"]:
        cv = this_week_metrics.get(k)
        pv = prev_week_metrics.get(k)
        if cv is not None and pv is not None and pv != 0:
            wow_change[k] = round((cv - pv) / abs(pv) * 100, 2)
        else:
            wow_change[k] = None

    # Top recommendations (top 5 by severity)
    recs = get_recommendations("all", "keyword", 100)
    severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    sorted_recs = sorted(
        recs,
        key=lambda r: severity_order.get(str(r.get("severity", "low")).lower(), 3),
    )
    top_recommendations = sorted_recs[:5]

    # Alerts
    # Campaigns over CPA target
    camps = _cache["camps"]
    campaigns_over_cpa = 0
    for _, camp in camps.iterrows():
        pf = camp.get("product_family", "")
        target = _target_cpa(pf)
        camp_data = st[st["campaign_id"] == camp["campaign_id"]]
        recent = camp_data[(camp_data["date"] >= this_week_start) & (camp_data["date"] <= this_week_end)]
        agg = _agg(recent)
        if agg["orders"] > 0 and agg["spend"] / agg["orders"] > target:
            campaigns_over_cpa += 1

    # Negative candidates: spend > $7, 0 conversions, clicks > 4
    neg_df = st[(st["date"] >= this_week_start) & (st["date"] <= this_week_end)]
    neg_agg = neg_df.groupby("search_term").agg(
        spend=("spend", "sum"),
        clicks=("clicks", "sum"),
        orders=("orders", "sum"),
    ).reset_index()
    negative_candidates = neg_agg[
        (neg_agg["spend"] > 7) & (neg_agg["orders"] == 0) & (neg_agg["clicks"] > 4)
    ]
    negative_candidates_count = len(negative_candidates)

    # Top performing keywords (top 5 by sales yesterday)
    if not yesterday_df.empty:
        top_kw = yesterday_df.groupby("keyword").agg(
            sales=("sales", "sum"), orders=("orders", "sum")
        ).sort_values("sales", ascending=False).head(5)
        top_performing_keywords = [
            {"keyword": kw, "sales": round(float(row["sales"]), 2), "orders": int(row["orders"])}
            for kw, row in top_kw.iterrows()
        ]
    else:
        top_performing_keywords = []

    return {
        "yesterday": {
            "sales": yesterday_metrics["sales"],
            "spend": yesterday_metrics["spend"],
            "acos": yesterday_metrics["acos"],
            "orders": yesterday_metrics["orders"],
            "roas": yesterday_metrics["roas"],
        },
        "last_week": {
            "sales": this_week_metrics["sales"],
            "spend": this_week_metrics["spend"],
            "acos": this_week_metrics["acos"],
            "orders": this_week_metrics["orders"],
            "roas": this_week_metrics["roas"],
        },
        "wow_change": wow_change,
        "top_recommendations": top_recommendations,
        "alerts": {
            "campaigns_over_cpa": campaigns_over_cpa,
            "negative_candidates_count": negative_candidates_count,
            "top_performing_keywords": top_performing_keywords,
        },
    }
