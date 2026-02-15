"""
Data service: loads CSVs, runs rule engine, caches results,
and provides aggregate functions for all API endpoints.
"""

import sys
import os
import json
import time
from pathlib import Path
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta

import pandas as pd
import numpy as np

# Add parent directory so we can import engine
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from engine import RuleEngine, Recommendation, ActionType, Severity

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "demo"
CONFIG_DIR = BASE_DIR / "config"
TARGETS_PATH = CONFIG_DIR / "targets.json"

# ── Cache ─────────────────────────────────────────────────────
_cache: Dict[str, Any] = {}
_cache_ts: float = 0
CACHE_TTL = 300  # 5 minutes


def _load_targets() -> dict:
    with open(TARGETS_PATH) as f:
        return json.load(f)


def _save_targets(data: dict):
    with open(TARGETS_PATH, "w") as f:
        json.dump(data, f, indent=2)


def _ensure_cache():
    global _cache, _cache_ts
    if _cache and (time.time() - _cache_ts < CACHE_TTL):
        return
    _rebuild_cache()


def invalidate_cache():
    global _cache_ts
    _cache_ts = 0


def _rebuild_cache():
    global _cache, _cache_ts

    # Load data
    campaigns_df = pd.read_csv(DATA_DIR / "campaigns.csv")
    st_df = pd.read_csv(DATA_DIR / "search_terms_daily.csv", parse_dates=["date"])
    pf_df = pd.read_csv(DATA_DIR / "product_families.csv")

    # Map product_family short names to full names from targets
    targets_raw = _load_targets()
    pf_map = {}  # short -> full display name
    for full_name, cfg in targets_raw.get("product_families", {}).items():
        short = full_name.split("(")[0].strip() if "(" in full_name else full_name
        pf_map[short] = full_name
        pf_map[full_name] = full_name

    # Add display product_family
    st_df["product_family_display"] = st_df["product_family"].map(
        lambda x: pf_map.get(x, x)
    )

    # Run rule engine
    engine = RuleEngine(
        targets=targets_raw.get("product_families", {}),
        defaults=targets_raw.get("defaults"),
    )
    recommendations = engine.run(st_df)

    # Assign IDs
    for i, rec in enumerate(recommendations):
        rec._id = f"REC-{i:05d}"

    today = st_df["date"].max()

    _cache = {
        "campaigns_df": campaigns_df,
        "st_df": st_df,
        "pf_df": pf_df,
        "recommendations": recommendations,
        "targets_raw": targets_raw,
        "today": today,
    }
    _cache_ts = time.time()


# ── Helpers ───────────────────────────────────────────────────

def _safe_cpa(spend, orders):
    return round(spend / orders, 2) if orders > 0 else None


def _health(cpa, target_cpa):
    if cpa is None:
        return "unknown"
    if cpa <= target_cpa:
        return "good"
    if cpa <= target_cpa * 1.3:
        return "warning"
    return "critical"


def _confidence_level(score: int) -> str:
    if score >= 70:
        return "high"
    if score >= 40:
        return "medium"
    return "low"


def _layer_signal(spend: float, orders: int, clicks: int = 0) -> str:
    """Determine signal type for a single time layer."""
    if spend == 0 and orders == 0:
        return "no_data"
    if orders == 0 and spend > 0:
        return "no_conv"
    if orders > 0 and spend > 0:
        # Use a rough CPA threshold — overspend if CPA > $30
        cpa = spend / orders
        return "overspend" if cpa > 30 else "efficient"
    return "no_data"


def _waterfall_agreement(rec: Recommendation) -> dict:
    """Compute per-layer signals and how many agree on the dominant signal."""
    layer_data = [
        {"key": "1d", "label": "1 Day", "spend": rec.spend_1d or 0, "orders": rec.orders_1d or 0},
        {"key": "7d", "label": "7 Days", "spend": rec.spend_7d or 0, "orders": rec.orders_7d or 0},
        {"key": "30d", "label": "30 Days", "spend": rec.spend_30d or 0, "orders": rec.orders_30d or 0},
        {"key": "lifetime", "label": "Lifetime", "spend": (rec.spend_30d or 0) * 2, "orders": (rec.orders_30d or 0) * 2},
    ]
    signals = []
    for ld in layer_data:
        sig = _layer_signal(ld["spend"], ld["orders"])
        signals.append({
            "key": ld["key"],
            "label": ld["label"],
            "signal": sig,
            "spend": round(ld["spend"], 2),
            "orders": ld["orders"],
        })
    # Count agreement
    signal_types = [s["signal"] for s in signals if s["signal"] not in ("no_data",)]
    if signal_types:
        from collections import Counter
        counts = Counter(signal_types)
        dominant, dominant_count = counts.most_common(1)[0]
    else:
        dominant, dominant_count = "no_data", 0
    return {
        "signals": signals,
        "agreeing": dominant_count,
        "total": 4,
        "dominant": dominant,
    }


def _is_learning(rec: Recommendation) -> bool:
    """A recommendation is in learning mode if data is insufficient (low confidence + recent)."""
    return rec.confidence_score < 25 and rec.time_layer in ("1d", "7d")


def _rec_to_dict(rec: Recommendation) -> dict:
    return {
        "id": getattr(rec, "_id", None),
        "keyword": rec.keyword,
        "campaign": rec.campaign,
        "campaign_type": rec.campaign_type,
        "product_family": rec.product_family,
        "ad_group": rec.ad_group,
        "action": rec.action.value,
        "severity": rec.severity.value,
        "reason": rec.reason,
        "confidence_score": rec.confidence_score,
        "confidence_level": _confidence_level(rec.confidence_score),
        "time_layer": rec.time_layer,
        "is_learning": _is_learning(rec),
        "waterfall_agreement": _waterfall_agreement(rec),
        "current_bid": rec.current_bid,
        "recommended_bid": rec.recommended_bid,
        "bid_change": rec.bid_change,
        "spend_1d": rec.spend_1d,
        "orders_1d": rec.orders_1d,
        "spend_7d": rec.spend_7d,
        "orders_7d": rec.orders_7d,
        "spend_30d": rec.spend_30d,
        "orders_30d": rec.orders_30d,
        "cpa_7d": rec.cpa_7d,
        "cpa_30d": rec.cpa_30d,
        "cpa_lifetime": rec.cpa_lifetime,
        "top_of_search_pct": rec.top_of_search_pct,
        "is_protected": rec.is_protected,
        "budget_current": rec.budget_current,
        "budget_recommended": rec.budget_recommended,
        "budget_utilization_pct": rec.budget_utilization_pct,
    }


# ── Public API ────────────────────────────────────────────────

def get_portfolio(granularity: str = "daily") -> dict:
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    recs = _cache["recommendations"]
    targets_raw = _cache["targets_raw"]
    today = _cache["today"]

    is_weekly = granularity == "weekly"
    lookback = timedelta(days=7) if is_weekly else timedelta(days=0)

    d_primary = st_df[st_df["date"] >= today - lookback]
    d7 = st_df[st_df["date"] >= today - timedelta(days=7)]

    total_spend_primary = round(d_primary["spend"].sum(), 2)
    total_orders_primary = int(d_primary["orders"].sum())
    total_spend_7d = d7["spend"].sum()
    total_orders_7d = int(d7["orders"].sum())

    critical_recs = [r for r in recs if r.severity == Severity.CRITICAL]
    non_stable = [r for r in recs if r.severity != Severity.STABLE]

    kpis = {
        "granularity": granularity,
        "total_spend_1d": total_spend_primary,
        "total_orders_1d": total_orders_primary,
        "overall_cpa_1d": _safe_cpa(total_spend_primary, total_orders_primary),
        "overall_cpa_7d": _safe_cpa(total_spend_7d, total_orders_7d),
        "active_campaigns": int(campaigns_df[campaigns_df["status"] == "active"].shape[0]),
        "open_recommendations": len(non_stable),
        "critical_count": len(critical_recs),
    }

    # Per product
    products = []
    pf_families = targets_raw.get("product_families", {})
    # Group by product_family_display
    for pf_display, pf_cfg in pf_families.items():
        short = pf_display.split("(")[0].strip() if "(" in pf_display else pf_display
        target_cpa = pf_cfg["target_cpa"]

        pf_st = st_df[st_df["product_family"] == short]
        pf_camps = campaigns_df[campaigns_df["product_family"] == short]

        pf_d1 = pf_st[pf_st["date"] >= today - lookback]
        pf_d7 = pf_st[pf_st["date"] >= today - timedelta(days=7)]
        pf_d30 = pf_st[pf_st["date"] >= today - timedelta(days=30)]

        s1 = round(pf_d1["spend"].sum(), 2)
        o1 = int(pf_d1["orders"].sum())
        s7 = pf_d7["spend"].sum()
        o7 = int(pf_d7["orders"].sum())
        s30 = pf_d30["spend"].sum()
        o30 = int(pf_d30["orders"].sum())

        cpa_1d = _safe_cpa(s1, o1)
        cpa_7d = _safe_cpa(s7, o7)
        cpa_30d = _safe_cpa(s30, o30)

        pf_recs = [r for r in recs if r.product_family == short or r.product_family == pf_display]
        pf_non_stable = [r for r in pf_recs if r.severity != Severity.STABLE]
        pf_critical = [r for r in pf_recs if r.severity == Severity.CRITICAL]

        products.append({
            "name": pf_display,
            "target_cpa": target_cpa,
            "campaigns_count": int(pf_camps.shape[0]),
            "spend_1d": s1,
            "orders_1d": o1,
            "cpa_1d": cpa_1d,
            "cpa_7d": cpa_7d,
            "cpa_30d": cpa_30d,
            "health": _health(cpa_7d, target_cpa),
            "recommendations_count": len(pf_non_stable),
            "critical_count": len(pf_critical),
        })

    return {"kpis": kpis, "products": products}


def get_product_detail(product_family: str) -> Optional[dict]:
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    recs = _cache["recommendations"]
    targets_raw = _cache["targets_raw"]
    today = _cache["today"]

    # Resolve product family name
    pf_families = targets_raw.get("product_families", {})
    matched_display = None
    matched_short = None
    for pf_display in pf_families:
        short = pf_display.split("(")[0].strip() if "(" in pf_display else pf_display
        if product_family.lower() in pf_display.lower() or pf_display.lower() in product_family.lower() or product_family.lower() == short.lower():
            matched_display = pf_display
            matched_short = short
            break

    if not matched_display:
        return None

    target_cfg = pf_families[matched_display]
    target_cpa = target_cfg["target_cpa"]

    pf_st = st_df[st_df["product_family"] == matched_short]
    pf_camps = campaigns_df[campaigns_df["product_family"] == matched_short]

    d1 = pf_st[pf_st["date"] >= today]
    d7 = pf_st[pf_st["date"] >= today - timedelta(days=7)]
    d30 = pf_st[pf_st["date"] >= today - timedelta(days=30)]

    s1, o1 = round(d1["spend"].sum(), 2), int(d1["orders"].sum())
    s7, o7 = round(d7["spend"].sum(), 2), int(d7["orders"].sum())
    s30, o30 = round(d30["spend"].sum(), 2), int(d30["orders"].sum())

    sales7 = d7["sales"].sum()
    acos_7d = round((s7 / sales7) * 100, 2) if sales7 > 0 else None

    # Budget utilization avg
    camp_daily = d7.groupby(["campaign_id", "date"])["spend"].sum().reset_index()
    camp_budgets = pf_camps.set_index("campaign_id")["daily_budget"]
    utils = []
    for cid, grp in camp_daily.groupby("campaign_id"):
        if cid in camp_budgets.index:
            budget = camp_budgets[cid]
            if budget > 0:
                utils.append(grp["spend"].mean() / budget)
    budget_util_avg = round(np.mean(utils), 2) if utils else None

    kpis = {
        "spend_1d": s1, "spend_7d": s7, "spend_30d": s30,
        "orders_1d": o1, "orders_7d": o7, "orders_30d": o30,
        "cpa_1d": _safe_cpa(s1, o1), "cpa_7d": _safe_cpa(s7, o7), "cpa_30d": _safe_cpa(s30, o30),
        "acos_7d": acos_7d,
        "budget_utilization_avg": budget_util_avg,
    }

    # Campaigns list
    campaigns_list = []
    for _, camp in pf_camps.iterrows():
        cid = camp["campaign_id"]
        cst = pf_st[pf_st["campaign_id"] == cid]
        cd1 = cst[cst["date"] >= today]
        cd7 = cst[cst["date"] >= today - timedelta(days=7)]

        cs1 = round(cd1["spend"].sum(), 2)
        co1 = int(cd1["orders"].sum())
        cs7 = cd7["spend"].sum()
        co7 = int(cd7["orders"].sum())
        budget = camp["daily_budget"]
        util = round(cs1 / budget, 2) if budget > 0 else 0

        camp_recs = [r for r in recs if r.campaign == camp["campaign_name"] and r.severity != Severity.STABLE]

        campaigns_list.append({
            "campaign_id": cid,
            "campaign_name": camp["campaign_name"],
            "campaign_type": camp["campaign_type"],
            "match_type": camp["match_type"],
            "daily_budget": budget,
            "spend_1d": cs1,
            "orders_1d": co1,
            "cpa_1d": _safe_cpa(cs1, co1),
            "cpa_7d": _safe_cpa(cs7, co7),
            "budget_utilization": util,
            "health": _health(_safe_cpa(cs7, co7), target_cpa),
            "recommendations_count": len(camp_recs),
            "status": camp["status"],
        })

    # Recommendations
    pf_recs = [_rec_to_dict(r) for r in recs
               if (r.product_family == matched_short or r.product_family == matched_display)
               and r.severity != Severity.STABLE]

    # Daily performance
    daily_perf = pf_st.groupby("date").agg(
        spend=("spend", "sum"), sales=("sales", "sum"), orders=("orders", "sum")
    ).reset_index()
    daily_perf["date"] = daily_perf["date"].dt.strftime("%Y-%m-%d")
    daily_perf = daily_perf.round(2).to_dict(orient="records")

    return {
        "product": {"name": matched_display, "target_cpa": target_cpa, **target_cfg},
        "kpis": kpis,
        "campaigns": campaigns_list,
        "recommendations": pf_recs,
        "daily_performance": daily_perf,
    }


def get_campaign_detail(campaign_id: str) -> Optional[dict]:
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    recs = _cache["recommendations"]
    targets_raw = _cache["targets_raw"]
    today = _cache["today"]

    camp_row = campaigns_df[campaigns_df["campaign_id"] == campaign_id]
    if camp_row.empty:
        return None
    camp = camp_row.iloc[0]
    cname = camp["campaign_name"]
    budget = camp["daily_budget"]

    cst = st_df[st_df["campaign_id"] == campaign_id]
    if cst.empty:
        return None

    d1 = cst[cst["date"] >= today]
    d7 = cst[cst["date"] >= today - timedelta(days=7)]
    d30 = cst[cst["date"] >= today - timedelta(days=30)]

    s1, o1 = round(d1["spend"].sum(), 2), int(d1["orders"].sum())
    s7, o7 = round(d7["spend"].sum(), 2), int(d7["orders"].sum())
    s30, o30 = round(d30["spend"].sum(), 2), int(d30["orders"].sum())
    sales7 = d7["sales"].sum()

    pf_short = camp["product_family"]
    pf_families = targets_raw.get("product_families", {})
    target_cpa = 10.0
    for pf_display, cfg in pf_families.items():
        short = pf_display.split("(")[0].strip() if "(" in pf_display else pf_display
        if short == pf_short or pf_display == pf_short:
            target_cpa = cfg["target_cpa"]
            break

    spend_today = s1
    util = round(spend_today / budget, 2) if budget > 0 else 0

    # Budget recommendation
    budget_rec = None
    budget_recommended = None
    for r in recs:
        if r.campaign == cname and r.action in (ActionType.BUDGET_INCREASE, ActionType.BUDGET_DECREASE):
            budget_rec = r.action.value
            budget_recommended = r.budget_recommended
            break

    kpis = {
        "spend_1d": s1, "spend_7d": s7, "spend_30d": s30,
        "orders_1d": o1, "orders_7d": o7, "orders_30d": o30,
        "cpa_1d": _safe_cpa(s1, o1), "cpa_7d": _safe_cpa(s7, o7), "cpa_30d": _safe_cpa(s30, o30),
        "acos_7d": round((s7 / sales7) * 100, 2) if sales7 > 0 else None,
    }

    budget_info = {
        "daily_budget": budget,
        "spend_today": spend_today,
        "utilization": util,
        "recommendation": budget_rec,
        "recommended_budget": budget_recommended,
    }

    # Keywords
    kw_groups = d7.groupby(["keyword", "match_type"])
    keywords_list = []
    for (kw, mt), grp in kw_groups:
        ks7 = round(grp["spend"].sum(), 2)
        ko7 = int(grp["orders"].sum())
        kc7 = int(grp["clicks"].sum())
        ki7 = int(grp["impressions"].sum())
        ksales7 = grp["sales"].sum()
        kbid = grp["bid"].iloc[-1] if "bid" in grp.columns else 0
        ktos = grp["top_of_search_pct"].mean() if "top_of_search_pct" in grp.columns else None

        kw_rec = None
        for r in recs:
            if r.campaign == cname and r.keyword == kw:
                kw_rec = _rec_to_dict(r)
                break

        keywords_list.append({
            "keyword": kw,
            "match_type": mt,
            "bid": round(kbid, 2),
            "impressions_7d": ki7,
            "clicks_7d": kc7,
            "spend_7d": ks7,
            "orders_7d": ko7,
            "cpa_7d": _safe_cpa(ks7, ko7),
            "acos_7d": round((ks7 / ksales7) * 100, 2) / 100 if ksales7 > 0 else None,
            "top_of_search_pct": round(ktos, 2) if ktos is not None else None,
            "recommendation": kw_rec,
            "health": _health(_safe_cpa(ks7, ko7), target_cpa),
        })

    # Daily performance
    daily_perf = cst.groupby("date").agg(
        spend=("spend", "sum"), sales=("sales", "sum"), orders=("orders", "sum")
    ).reset_index()
    daily_perf["date"] = daily_perf["date"].dt.strftime("%Y-%m-%d")
    daily_perf = daily_perf.round(2).to_dict(orient="records")

    return {
        "campaign": {
            "campaign_id": campaign_id,
            "campaign_name": cname,
            "campaign_type": camp["campaign_type"],
            "match_type": camp["match_type"],
            "product_family": pf_short,
            "status": camp["status"],
        },
        "kpis": kpis,
        "budget": budget_info,
        "keywords": keywords_list,
        "daily_performance": daily_perf,
    }


def get_keyword_detail(campaign_id: str, keyword: str) -> Optional[dict]:
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    recs = _cache["recommendations"]
    targets_raw = _cache["targets_raw"]
    today = _cache["today"]

    camp_row = campaigns_df[campaigns_df["campaign_id"] == campaign_id]
    if camp_row.empty:
        return None
    camp = camp_row.iloc[0]
    cname = camp["campaign_name"]
    pf_short = camp["product_family"]

    kw_df = st_df[(st_df["campaign_id"] == campaign_id) & (st_df["keyword"] == keyword)]
    if kw_df.empty:
        return None

    pf_families = targets_raw.get("product_families", {})
    target_cpa = 10.0
    pf_display = pf_short
    for pfd, cfg in pf_families.items():
        short = pfd.split("(")[0].strip() if "(" in pfd else pfd
        if short == pf_short or pfd == pf_short:
            target_cpa = cfg["target_cpa"]
            pf_display = pfd
            break

    match_type = kw_df["match_type"].iloc[0]
    current_bid = kw_df["bid"].iloc[-1] if "bid" in kw_df.columns else 0
    tos = kw_df["top_of_search_pct"].mean() if "top_of_search_pct" in kw_df.columns else None

    is_protected = any(bt in keyword.lower() for bt in ["dr brace", "drbrace"])

    # Waterfall layers
    def layer(subset, label):
        c = int(subset["clicks"].sum())
        s = round(subset["spend"].sum(), 2)
        o = int(subset["orders"].sum())
        sl = subset["sales"].sum()
        cpa = _safe_cpa(s, o)
        acos = round(s / sl, 2) if sl > 0 else None
        # Determine status
        if o == 0 and c >= 2:
            status, reason = "flagged", f"{c} clicks, 0 orders"
        elif cpa and cpa > target_cpa:
            status, reason = "warning", f"CPA ${cpa} above target ${target_cpa}"
        elif cpa and cpa <= target_cpa:
            status, reason = "good", f"CPA ${cpa} within target"
        elif o == 0 and c < 2:
            status, reason = "insufficient_data", "Not enough data"
        else:
            status, reason = "review", "Needs review"
        return {"clicks": c, "spend": s, "orders": o, "cpa": cpa, "acos": acos, "status": status, "reason": reason}

    d1 = kw_df[kw_df["date"] >= today]
    d7 = kw_df[kw_df["date"] >= today - timedelta(days=7)]
    d30 = kw_df[kw_df["date"] >= today - timedelta(days=30)]

    waterfall = {
        "layer_1d": layer(d1, "1d"),
        "layer_7d": layer(d7, "7d"),
        "layer_30d": layer(d30, "30d"),
        "layer_lifetime": layer(kw_df, "lifetime"),
    }

    # Find recommendation
    kw_rec = None
    for r in recs:
        if r.campaign == cname and r.keyword == keyword:
            kw_rec = _rec_to_dict(r)
            break

    # Daily data
    daily = kw_df.groupby("date").agg(
        spend=("spend", "sum"), clicks=("clicks", "sum"), orders=("orders", "sum")
    ).reset_index()
    daily["date"] = daily["date"].dt.strftime("%Y-%m-%d")
    daily = daily.round(2).to_dict(orient="records")

    return {
        "keyword": keyword,
        "campaign_id": campaign_id,
        "campaign_name": cname,
        "product_family": pf_display,
        "match_type": match_type,
        "current_bid": round(current_bid, 2),
        "target_cpa": target_cpa,
        "is_protected": is_protected,
        "top_of_search_pct": round(tos, 2) if tos is not None else None,
        "waterfall": waterfall,
        "recommendation": kw_rec,
        "daily_data": daily,
    }


def get_analytics(product_family: str = "all") -> dict:
    _ensure_cache()
    st_df = _cache["st_df"]
    targets_raw = _cache["targets_raw"]

    if product_family != "all":
        # Filter
        pf_families = targets_raw.get("product_families", {})
        matched_short = None
        for pfd in pf_families:
            short = pfd.split("(")[0].strip() if "(" in pfd else pfd
            if product_family.lower() in pfd.lower() or pfd.lower() in product_family.lower() or product_family.lower() == short.lower():
                matched_short = short
                break
        if matched_short:
            df = st_df[st_df["product_family"] == matched_short]
        else:
            df = st_df
    else:
        df = st_df

    # Daily trend
    daily = df.groupby("date").agg(
        spend=("spend", "sum"), sales=("sales", "sum"), orders=("orders", "sum")
    ).reset_index()
    daily["acos"] = (daily["spend"] / daily["sales"] * 100).round(2).replace([np.inf, -np.inf], 0)
    daily["date"] = daily["date"].dt.strftime("%Y-%m-%d")
    daily_trend = daily.round(2).to_dict(orient="records")

    # By product
    by_product = df.groupby("product_family").agg(
        spend=("spend", "sum"), sales=("sales", "sum"), orders=("orders", "sum")
    ).reset_index().rename(columns={"product_family": "product_family"})
    by_product = by_product.round(2).to_dict(orient="records")

    # By campaign type: extract from campaign_name
    df2 = df.copy()
    df2["type"] = df2["campaign_name"].str.split("|").str[0].str.strip()
    by_type = df2.groupby("type").agg(
        spend=("spend", "sum"), sales=("sales", "sum")
    ).reset_index().round(2).to_dict(orient="records")

    # Top keywords
    kw_agg = df.groupby("keyword").agg(
        spend=("spend", "sum"), orders=("orders", "sum"), sales=("sales", "sum")
    ).reset_index()
    kw_agg["acos"] = (kw_agg["spend"] / kw_agg["sales"] * 100).round(2).replace([np.inf, -np.inf], 0)
    top_kw = kw_agg.nlargest(20, "spend")[["keyword", "spend", "orders", "acos"]].round(2).to_dict(orient="records")

    # ACOS daily
    acos_daily = daily[["date", "acos"]].copy()
    acos_daily["target"] = 25.0  # default
    acos_daily = acos_daily.to_dict(orient="records")

    return {
        "daily_trend": daily_trend,
        "by_product": by_product,
        "by_campaign_type": by_type,
        "top_keywords": top_kw,
        "acos_daily": acos_daily,
    }


def get_settings() -> dict:
    return _load_targets()


def save_settings(data: dict) -> dict:
    _save_targets(data)
    invalidate_cache()
    return data


# Recommendation actions log
_rec_actions: List[dict] = []


def approve_recommendation(rec_id: str, reason: str = "") -> Optional[dict]:
    _ensure_cache()
    for r in _cache["recommendations"]:
        if getattr(r, "_id", None) == rec_id:
            entry = {"rec_id": rec_id, "action": "approved", "reason": reason, "timestamp": time.time()}
            _rec_actions.append(entry)
            return entry
    return None


def reject_recommendation(rec_id: str, reason: str = "") -> Optional[dict]:
    _ensure_cache()
    for r in _cache["recommendations"]:
        if getattr(r, "_id", None) == rec_id:
            entry = {"rec_id": rec_id, "action": "rejected", "reason": reason, "timestamp": time.time()}
            _rec_actions.append(entry)
            return entry
    return None


def get_morning_brief() -> dict:
    """Build morning brief summary with yesterday vs last week metrics, top recs, and alerts."""
    _ensure_cache()
    st_df = _cache["st_df"]
    today = _cache["today"]
    recs = _cache["recommendations"]
    targets_raw = _cache["targets_raw"]

    yesterday = today
    day_before = today - timedelta(days=1)
    week_ago_start = today - timedelta(days=7)
    two_weeks_ago_start = today - timedelta(days=14)

    # Yesterday metrics
    y_df = st_df[st_df["date"] == yesterday]
    y_spend = float(y_df["spend"].sum())
    y_sales = float(y_df["sales"].sum())
    y_orders = int(y_df["orders"].sum())
    y_acos = round(y_spend / y_sales * 100, 2) if y_sales > 0 else 0.0
    y_roas = round(y_sales / y_spend, 2) if y_spend > 0 else 0.0

    # Day before (for overnight change)
    db_df = st_df[st_df["date"] == day_before]
    db_orders = int(db_df["orders"].sum())
    db_spend = float(db_df["spend"].sum())

    # Last 7 days
    lw_df = st_df[(st_df["date"] > week_ago_start) & (st_df["date"] <= today)]
    lw_spend = float(lw_df["spend"].sum())
    lw_sales = float(lw_df["sales"].sum())
    lw_orders = int(lw_df["orders"].sum())
    lw_acos = round(lw_spend / lw_sales * 100, 2) if lw_sales > 0 else 0.0
    lw_roas = round(lw_sales / lw_spend, 2) if lw_spend > 0 else 0.0

    # Previous 7 days (for WoW)
    pw_df = st_df[(st_df["date"] > two_weeks_ago_start) & (st_df["date"] <= week_ago_start)]
    pw_spend = float(pw_df["spend"].sum())
    pw_sales = float(pw_df["sales"].sum())
    pw_orders = int(pw_df["orders"].sum())
    pw_acos = round(pw_spend / pw_sales * 100, 2) if pw_sales > 0 else 0.0
    pw_roas = round(pw_sales / pw_spend, 2) if pw_spend > 0 else 0.0

    def _pct_change(current: float, previous: float) -> float:
        if previous == 0:
            return 0.0
        return round((current - previous) / previous * 100, 1)

    wow_change = {
        "sales": _pct_change(lw_sales, pw_sales),
        "spend": _pct_change(lw_spend, pw_spend),
        "acos": _pct_change(lw_acos, pw_acos),
        "orders": _pct_change(lw_orders, pw_orders),
        "roas": _pct_change(lw_roas, pw_roas),
    }

    # Top recommendations (non-stable, sorted by confidence)
    top_recs = []
    for r in sorted(recs, key=lambda x: x.confidence_score if hasattr(x, "confidence_score") else 0, reverse=True):
        if r.action == ActionType.STABLE:
            continue
        top_recs.append({
            "id": getattr(r, "_id", ""),
            "keyword": r.keyword,
            "campaign": r.campaign,
            "action": r.action.value,
            "product_family": r.product_family,
            "confidence": _confidence_level(r.confidence_score if hasattr(r, "confidence_score") else 0),
        })
        if len(top_recs) >= 5:
            break

    # Alerts: campaigns over CPA
    pf_targets = targets_raw.get("product_families", {})
    default_cpa = targets_raw.get("defaults", {}).get("target_cpa", 10.0)
    campaigns_over_cpa = 0
    camp_groups = y_df.groupby(["campaign_id", "product_family"]).agg(
        spend=("spend", "sum"), orders=("orders", "sum")
    ).reset_index()
    for _, row in camp_groups.iterrows():
        if row["orders"] > 0:
            cpa = row["spend"] / row["orders"]
            # Find target for this product family
            target = default_cpa
            for pf_name, pf_cfg in pf_targets.items():
                if row["product_family"] in pf_name or pf_name in row["product_family"]:
                    target = pf_cfg.get("target_cpa", default_cpa)
                    break
            if cpa > target:
                campaigns_over_cpa += 1

    # Negative candidates: spend > $7, 0 conversions, clicks > 4
    neg_df = st_df.groupby("search_term").agg(
        spend=("spend", "sum"), orders=("orders", "sum"), clicks=("clicks", "sum")
    ).reset_index()
    neg_candidates = int(((neg_df["spend"] > 7) & (neg_df["orders"] == 0) & (neg_df["clicks"] > 4)).sum())

    # Top performing keywords
    top_kw_df = y_df.groupby("keyword").agg(sales=("sales", "sum"), orders=("orders", "sum")).reset_index()
    top_kw = top_kw_df.nlargest(5, "sales")[["keyword", "sales"]].to_dict(orient="records")

    return {
        "yesterday": {
            "sales": y_sales,
            "spend": y_spend,
            "orders": y_orders,
            "acos": y_acos,
            "roas": y_roas,
        },
        "last_week": {
            "sales": lw_sales,
            "spend": lw_spend,
            "orders": lw_orders,
            "acos": lw_acos,
            "roas": lw_roas,
        },
        "wow_change": wow_change,
        "overnight_change": {
            "orders_diff": y_orders - db_orders,
            "spend_diff": round(y_spend - db_spend, 2),
        },
        "top_recommendations": top_recs,
        "alerts": {
            "campaigns_over_cpa": campaigns_over_cpa,
            "negative_candidates_count": neg_candidates,
            "top_performing_keywords": top_kw,
        },
        "acos_target": 25.0,  # overall default
    }


def get_recommendations(portfolio: Optional[str] = None, action_filter: Optional[str] = None) -> list:
    """Get all recommendations as dicts, optionally filtered by portfolio and action type."""
    _ensure_cache()
    recs = _cache["recommendations"]
    result = []
    for r in recs:
        if r.action == ActionType.STABLE:
            continue
        if portfolio and portfolio.lower() != "all" and r.product_family.lower() != portfolio.lower():
            continue
        if action_filter and action_filter.lower() != "all" and r.action.value.lower() != action_filter.lower():
            continue
        result.append(_rec_to_dict(r))
    # Sort by confidence_score descending
    result.sort(key=lambda x: x["confidence_score"], reverse=True)
    return result


# ── Decision Log ─────────────────────────────────────────────

_decision_log: List[dict] = []
_decision_counter = 0


def create_decision(recommendation_id: str, decision: str) -> dict:
    """Create a decision record from a recommendation."""
    global _decision_counter
    _ensure_cache()

    # Try to find the recommendation to snapshot it
    all_recs = get_recommendations(portfolio=None)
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
        "reason": snapshot.get("reason", ""),
        "decision": decision,
        "decided_at": datetime.utcnow().isoformat() + "Z",
        "recommendation_snapshot": snapshot,
    }
    _decision_log.append(entry)
    return entry


def get_decisions(page: int = 1, page_size: int = 50, decision_filter: Optional[str] = None) -> dict:
    """Return paginated decision history sorted by decided_at desc."""
    filtered = _decision_log
    if decision_filter and decision_filter != "all":
        filtered = [d for d in filtered if d["decision"] == decision_filter]
    sorted_log = sorted(filtered, key=lambda x: x["decided_at"], reverse=True)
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


# ── Drill-down: campaigns list & products list ────────────────

def get_campaigns_list(
    start_date: str = None,
    end_date: str = None,
    portfolio: str = None,
    product_family: str = None,
    sort_by: str = "spend",
    sort_dir: str = "desc",
) -> list:
    """Return flat list of campaigns with aggregated metrics."""
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    today = _cache["today"]

    # Filter by product_family or portfolio (same thing)
    pf_filter = product_family or portfolio
    camps = campaigns_df.copy()
    if pf_filter and pf_filter != "All":
        # Try exact match first, then try short name extraction
        mask = camps["product_family"] == pf_filter
        if not mask.any():
            # Try extracting short name from display name like "OKB (Knee Brace)" -> "OKB"
            short = pf_filter.split("(")[0].strip() if "(" in pf_filter else pf_filter
            mask = camps["product_family"] == short
        camps = camps[mask]

    if camps.empty:
        return []

    # Date range
    if start_date:
        try:
            sd = pd.Timestamp(start_date)
        except Exception:
            sd = today - timedelta(days=7)
    else:
        sd = today - timedelta(days=7)

    if end_date:
        try:
            ed = pd.Timestamp(end_date)
        except Exception:
            ed = today
    else:
        ed = today

    period = st_df[(st_df["date"] >= sd) & (st_df["date"] <= ed)]

    results = []
    for _, camp in camps.iterrows():
        cid = camp["campaign_id"]
        cst = period[period["campaign_id"] == cid]
        spend = round(cst["spend"].sum(), 2)
        clicks = int(cst["clicks"].sum())
        impressions = int(cst["impressions"].sum())
        orders = int(cst["orders"].sum())
        sales = round(cst["sales"].sum(), 2)
        acos = round((spend / sales) * 100, 2) if sales > 0 else 0
        roas = round(sales / spend, 2) if spend > 0 else 0
        ctr = round((clicks / impressions) * 100, 2) if impressions > 0 else 0
        cvr = round((orders / clicks) * 100, 2) if clicks > 0 else 0
        cpc = round(spend / clicks, 2) if clicks > 0 else 0

        results.append({
            "campaign_id": cid,
            "campaign_name": camp["campaign_name"],
            "campaign_type": camp["campaign_type"],
            "product_family": camp["product_family"],
            "match_type": camp.get("match_type", ""),
            "spend": spend,
            "clicks": clicks,
            "impressions": impressions,
            "orders": orders,
            "sales": sales,
            "acos": acos,
            "roas": roas,
            "ctr": ctr,
            "cvr": cvr,
            "cpc": cpc,
            "daily_budget": camp.get("daily_budget", 0),
            "status": camp.get("status", "unknown"),
        })

    # Sort
    reverse = sort_dir == "desc"
    results.sort(key=lambda x: x.get(sort_by, 0) or 0, reverse=reverse)

    return results


def get_negatives(portfolio: str = None, sort_by: str = "spend") -> list:
    """Return negative candidates (spend>$7, 0 conversions, clicks>4) with confidence and waterfall data."""
    _ensure_cache()
    st_df = _cache["st_df"]

    # Aggregate across all dates per search_term + campaign + product_family
    agg = st_df.groupby(["search_term", "campaign_name", "product_family", "keyword", "match_type"]).agg(
        spend=("spend", "sum"),
        clicks=("clicks", "sum"),
        impressions=("impressions", "sum"),
        orders=("orders", "sum"),
        sales=("sales", "sum"),
    ).reset_index()

    # Filter: spend > $7, 0 conversions, clicks > 4
    neg = agg[(agg["spend"] > 7) & (agg["orders"] == 0) & (agg["clicks"] > 4)].copy()

    if portfolio and portfolio != "All":
        neg = neg[neg["product_family"] == portfolio]

    # Build waterfall-like data per search term using time windows
    today = _cache["today"]
    results = []
    for _, row in neg.iterrows():
        st_mask = st_df["search_term"] == row["search_term"]
        st_rows = st_df[st_mask]

        # Time layers
        d1 = st_rows[st_rows["date"] >= today - timedelta(days=1)]
        d7 = st_rows[st_rows["date"] >= today - timedelta(days=7)]
        d30 = st_rows[st_rows["date"] >= today - timedelta(days=30)]

        spend_1d, orders_1d = float(d1["spend"].sum()), int(d1["orders"].sum())
        spend_7d, orders_7d = float(d7["spend"].sum()), int(d7["orders"].sum())
        spend_30d, orders_30d = float(d30["spend"].sum()), int(d30["orders"].sum())
        spend_lt, orders_lt = float(row["spend"]), int(row["orders"])

        # Build waterfall signals
        layers = [
            {"key": "1d", "label": "1 Day", "spend": round(spend_1d, 2), "orders": orders_1d},
            {"key": "7d", "label": "7 Days", "spend": round(spend_7d, 2), "orders": orders_7d},
            {"key": "30d", "label": "30 Days", "spend": round(spend_30d, 2), "orders": orders_30d},
            {"key": "lifetime", "label": "Lifetime", "spend": round(spend_lt, 2), "orders": orders_lt},
        ]
        signals = []
        for ld in layers:
            sig = _layer_signal(ld["spend"], ld["orders"])
            signals.append({**ld, "signal": sig})

        signal_types = [s["signal"] for s in signals if s["signal"] != "no_data"]
        if signal_types:
            from collections import Counter
            counts = Counter(signal_types)
            dominant, dominant_count = counts.most_common(1)[0]
        else:
            dominant, dominant_count = "no_data", 0

        # Confidence: based on how much data we have
        data_points = int(row["clicks"])
        if data_points >= 20:
            confidence_score = min(90, 50 + data_points)
        elif data_points >= 10:
            confidence_score = 40 + data_points
        else:
            confidence_score = data_points * 4

        results.append({
            "search_term": row["search_term"],
            "keyword": row["keyword"],
            "match_type": row["match_type"],
            "campaign_name": row["campaign_name"],
            "product_family": row["product_family"],
            "clicks": int(row["clicks"]),
            "impressions": int(row["impressions"]),
            "spend": round(float(row["spend"]), 2),
            "orders": int(row["orders"]),
            "sales": round(float(row["sales"]), 2),
            "acos": None,
            "confidence_score": confidence_score,
            "confidence_level": _confidence_level(confidence_score),
            "waterfall_agreement": {
                "signals": signals,
                "agreeing": dominant_count,
                "total": 4,
                "dominant": dominant,
            },
            "negative_reason": f"Spent ${round(float(row['spend']), 2)} with {int(row['clicks'])} clicks and 0 conversions",
        })

    # Sort
    if sort_by == "clicks":
        results.sort(key=lambda x: x["clicks"], reverse=True)
    elif sort_by == "confidence":
        results.sort(key=lambda x: x["confidence_score"], reverse=True)
    else:
        results.sort(key=lambda x: x["spend"], reverse=True)

    return results


def get_products_list(portfolio: str = None) -> list:
    """Return list of product families with aggregated metrics."""
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    targets_raw = _cache["targets_raw"]
    today = _cache["today"]

    pf_families = targets_raw.get("product_families", {})
    results = []

    for pf_display, pf_cfg in pf_families.items():
        short = pf_display.split("(")[0].strip() if "(" in pf_display else pf_display

        if portfolio and portfolio != "All" and short != portfolio and pf_display != portfolio:
            continue

        pf_st = st_df[st_df["product_family"] == short]
        d7 = pf_st[pf_st["date"] >= today - timedelta(days=7)]

        spend = round(d7["spend"].sum(), 2)
        orders = int(d7["orders"].sum())
        sales = round(d7["sales"].sum(), 2)
        acos = round((spend / sales) * 100, 2) if sales > 0 else 0
        cpa = _safe_cpa(spend, orders)

        results.append({
            "product_family": short,
            "display_name": pf_display,
            "sales": sales,
            "spend": spend,
            "orders": orders,
            "acos": acos,
            "cpa": cpa,
            "target_cpa": pf_cfg["target_cpa"],
            "campaigns_count": int(campaigns_df[campaigns_df["product_family"] == short].shape[0]),
        })

    return results


# ── Anomaly Detection ─────────────────────────────────────────

def get_anomalies() -> list:
    """Detect anomalies: spend spikes, CPA jumps, impression drops."""
    _ensure_cache()
    st_df = _cache["st_df"]
    today = _cache["today"]

    anomalies = []
    detected_at = today.isoformat() if hasattr(today, 'isoformat') else str(today)

    # Group by campaign and date for daily aggregates
    daily = st_df.groupby(["campaign_name", "date"]).agg(
        spend=("spend", "sum"),
        impressions=("impressions", "sum"),
        clicks=("clicks", "sum"),
        orders=("orders", "sum"),
    ).reset_index()

    campaigns = daily["campaign_name"].unique()

    for camp in campaigns:
        camp_data = daily[daily["campaign_name"] == camp].sort_values("date")
        if len(camp_data) < 2:
            continue

        latest = camp_data.iloc[-1]
        # 7-day averages (exclude latest day)
        hist = camp_data.iloc[:-1].tail(7)
        if len(hist) == 0:
            continue

        avg_spend = hist["spend"].mean()
        avg_impressions = hist["impressions"].mean()
        avg_orders = hist["orders"].mean()
        avg_cpa = avg_spend / avg_orders if avg_orders > 0 else None

        latest_spend = float(latest["spend"])
        latest_impressions = float(latest["impressions"])
        latest_orders = float(latest["orders"])
        latest_cpa = latest_spend / latest_orders if latest_orders > 0 else None

        # Spend spike: >2x daily avg
        if avg_spend > 0 and latest_spend > 2 * avg_spend:
            change_pct = round((latest_spend - avg_spend) / avg_spend * 100, 1)
            anomalies.append({
                "type": "spend_spike",
                "severity": "high" if change_pct > 200 else "medium",
                "campaign": str(camp),
                "metric": "spend",
                "current_value": round(latest_spend, 2),
                "baseline_value": round(float(avg_spend), 2),
                "change_pct": change_pct,
                "detected_at": detected_at,
            })

        # CPA jump: >50% vs 7d avg
        if avg_cpa is not None and latest_cpa is not None and avg_cpa > 0:
            cpa_change = (latest_cpa - avg_cpa) / avg_cpa * 100
            if cpa_change > 50:
                anomalies.append({
                    "type": "cpa_jump",
                    "severity": "high" if cpa_change > 100 else "medium",
                    "campaign": str(camp),
                    "metric": "cpa",
                    "current_value": round(latest_cpa, 2),
                    "baseline_value": round(float(avg_cpa), 2),
                    "change_pct": round(cpa_change, 1),
                    "detected_at": detected_at,
                })

        # Impression drop: >40% vs 7d avg
        if avg_impressions > 0 and latest_impressions < avg_impressions * 0.6:
            drop_pct = round((avg_impressions - latest_impressions) / avg_impressions * 100, 1)
            anomalies.append({
                "type": "impression_drop",
                "severity": "high" if drop_pct > 60 else "medium",
                "campaign": str(camp),
                "metric": "impressions",
                "current_value": round(latest_impressions, 2),
                "baseline_value": round(float(avg_impressions), 2),
                "change_pct": round(-drop_pct, 1),
                "detected_at": detected_at,
            })

    # Sort by severity (high first)
    severity_order = {"high": 0, "medium": 1, "low": 2}
    anomalies.sort(key=lambda a: severity_order.get(a["severity"], 9))
    return anomalies


# ── Budget Pacing ─────────────────────────────────────────────

def get_budget_pacing() -> list:
    """Return per-campaign budget pacing with projections."""
    _ensure_cache()
    st_df = _cache["st_df"]
    campaigns_df = _cache["campaigns_df"]
    today = _cache["today"]

    today_date = pd.Timestamp(today)
    day_of_month = today_date.day
    days_in_month = today_date.days_in_month
    days_remaining = days_in_month - day_of_month

    # Daily spend per campaign
    daily = st_df.groupby(["campaign_name", "date"]).agg(
        spend=("spend", "sum"),
    ).reset_index()

    results = []
    for _, camp_row in campaigns_df.iterrows():
        camp_name = camp_row["campaign_name"]
        # Use daily_budget if available, else estimate from avg spend
        daily_budget = float(camp_row["daily_budget"]) if "daily_budget" in camp_row.index and pd.notna(camp_row.get("daily_budget")) else None

        camp_daily = daily[daily["campaign_name"] == camp_name].sort_values("date")
        if len(camp_daily) == 0:
            continue

        # Today's spend
        today_spend_row = camp_daily[camp_daily["date"] == today_date]
        spent_today = float(today_spend_row["spend"].sum()) if len(today_spend_row) > 0 else 0.0

        # Average daily spend over last 7 days for projection
        recent = camp_daily.tail(7)
        avg_daily = float(recent["spend"].mean()) if len(recent) > 0 else 0.0

        # If no daily_budget column, estimate as avg * 1.2
        if daily_budget is None:
            daily_budget = round(avg_daily * 1.2, 2) if avg_daily > 0 else 50.0

        # Projected daily = avg of recent spend
        projected_daily = round(avg_daily, 2)

        # Pacing status
        if daily_budget > 0:
            pacing_ratio = projected_daily / daily_budget
            if pacing_ratio < 0.8:
                pacing_status = "underpacing"
            elif pacing_ratio > 1.1:
                pacing_status = "overpacing"
            else:
                pacing_status = "on_track"
        else:
            pacing_status = "on_track"

        # Monthly projections
        month_start = today_date.replace(day=1)
        month_data = camp_daily[camp_daily["date"] >= month_start]
        spent_this_month = float(month_data["spend"].sum())
        projected_monthly = round(spent_this_month + (avg_daily * days_remaining), 2)

        results.append({
            "campaign": str(camp_name),
            "daily_budget": round(daily_budget, 2),
            "spent_today": round(spent_today, 2),
            "projected_daily": projected_daily,
            "pacing_status": pacing_status,
            "days_remaining_in_month": int(days_remaining),
            "projected_monthly_spend": projected_monthly,
        })

    return results


def get_harvest_candidates() -> list:
    """Identify converting search terms from broad/auto campaigns not yet targeted as exact."""
    _ensure_cache()
    st_df = _cache["st_df"]
    targets_raw = _load_targets()

    agg = st_df.groupby(["search_term", "campaign_name", "match_type", "product_family"]).agg(
        impressions=("impressions", "sum"),
        clicks=("clicks", "sum"),
        spend=("spend", "sum"),
        orders=("orders", "sum"),
        sales=("sales", "sum"),
    ).reset_index()

    broad_auto = agg[agg["match_type"].isin(["broad", "auto"])]
    exact_terms = set(agg[agg["match_type"] == "exact"]["search_term"].str.lower().unique())

    candidates = broad_auto[
        (broad_auto["orders"] >= 2) &
        (~broad_auto["search_term"].str.lower().isin(exact_terms))
    ].copy()

    candidates["cpa"] = candidates.apply(
        lambda r: round(r["spend"] / r["orders"], 2) if r["orders"] > 0 else None, axis=1
    )

    pf_targets = targets_raw.get("product_families", {})
    defaults = targets_raw.get("defaults", {})
    default_cpa = defaults.get("target_cpa", 15.0) if defaults else 15.0

    def _good_cpa(row):
        target = default_cpa
        for name, cfg in pf_targets.items():
            short = name.split("(")[0].strip() if "(" in name else name
            if short == row["product_family"] or name == row["product_family"]:
                target = cfg.get("target_cpa", default_cpa)
                break
        return row["cpa"] is not None and row["cpa"] <= target * 1.5

    candidates = candidates[candidates.apply(_good_cpa, axis=1)]
    candidates = candidates.sort_values("orders", ascending=False)

    results = []
    for _, row in candidates.iterrows():
        suggested_bid = round(row["spend"] / row["clicks"], 2) if row["clicks"] > 0 else 0.75
        results.append({
            "search_term": str(row["search_term"]),
            "campaign": str(row["campaign_name"]),
            "product_family": str(row["product_family"]),
            "match_type": str(row["match_type"]),
            "orders": int(row["orders"]),
            "clicks": int(row["clicks"]),
            "spend": round(float(row["spend"]), 2),
            "sales": round(float(row["sales"]), 2),
            "cpa": float(row["cpa"]),
            "suggested_match_type": "exact",
            "suggested_bid": suggested_bid,
        })

    return results


def get_competitor_terms() -> list:
    """Search terms with high impressions but low click share — suggests competitor presence."""
    _ensure_cache()
    st_df = _cache["st_df"]

    agg = st_df.groupby(["search_term", "campaign_name", "product_family"]).agg(
        impressions=("impressions", "sum"),
        clicks=("clicks", "sum"),
        spend=("spend", "sum"),
        orders=("orders", "sum"),
    ).reset_index()

    agg["ctr"] = agg.apply(
        lambda r: round(r["clicks"] / r["impressions"] * 100, 2) if r["impressions"] > 0 else 0, axis=1
    )

    imp_threshold = agg["impressions"].quantile(0.75)
    competitors = agg[
        (agg["impressions"] >= imp_threshold) &
        (agg["ctr"] < 0.3)
    ].sort_values("impressions", ascending=False)

    results = []
    for _, row in competitors.iterrows():
        results.append({
            "search_term": str(row["search_term"]),
            "campaign": str(row["campaign_name"]),
            "product_family": str(row["product_family"]),
            "impressions": int(row["impressions"]),
            "clicks": int(row["clicks"]),
            "ctr": float(row["ctr"]),
            "spend": round(float(row["spend"]), 2),
            "orders": int(row["orders"]),
            "competitive_pressure": "high" if row["ctr"] < 0.1 else "medium",
        })

    return results
