import pandas as pd
import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from engine.rules import RuleEngine
from engine.models import Recommendation, ActionType, Severity, ACTION_SEVERITY


# ── Constants ─────────────────────────────────────────────────

COLORS = {
    "bg": "#0a0a0f",
    "surface": "#12131a",
    "surface_hover": "#1a1b26",
    "border": "rgba(255,255,255,0.06)",
    "primary": "#6C5CE7",
    "success": "#00D26A",
    "warning": "#FBBF24",
    "danger": "#EF4444",
    "info": "#3B82F6",
    "text": "#F1F5F9",
    "text_secondary": "#64748B",
    "text_muted": "#475569",
}

SEVERITY_MAP = {
    "critical": {"badge_class": "badge-critical", "dot_class": "critical", "label": "Critical", "color": COLORS["danger"]},
    "warning": {"badge_class": "badge-warning", "dot_class": "warning", "label": "Warning", "color": COLORS["warning"]},
    "opportunity": {"badge_class": "badge-opportunity", "dot_class": "positive", "label": "Opportunity", "color": COLORS["success"]},
    "info": {"badge_class": "badge-info", "dot_class": "info", "label": "Info", "color": COLORS["info"]},
    "stable": {"badge_class": "badge-info", "dot_class": "info", "label": "Stable", "color": COLORS["info"]},
}

ACTION_DISPLAY = {
    "BID_DOWN": {"label": "↓ Lower Bid", "tag_class": "warning"},
    "BID_UP": {"label": "↑ Raise Bid", "tag_class": "success"},
    "BID_UP_NEW": {"label": "↑ Boost New", "tag_class": "success"},
    "NEGATIVE_CANDIDATE": {"label": "⛔ Neg. Candidate", "tag_class": "danger"},
    "BUDGET_INCREASE": {"label": "💰 Budget Up", "tag_class": "success"},
    "BUDGET_DECREASE": {"label": "📉 Budget Down", "tag_class": "warning"},
    "MANUAL_REVIEW": {"label": "👁 Review", "tag_class": "warning"},
    "STABLE": {"label": "✓ Stable", "tag_class": "info"},
}

CAMPAIGN_TYPE_COLORS = {
    "SP": "#6C5CE7",
    "SB": "#3B82F6",
    "SBV": "#EC4899",
    "SD": "#F97316",
}

CHART_PALETTE = ['#6C5CE7', '#3B82F6', '#00D26A', '#FBBF24', '#EF4444', '#EC4899']

PLOTLY_LAYOUT = dict(
    paper_bgcolor='rgba(0,0,0,0)',
    plot_bgcolor='rgba(0,0,0,0)',
    font=dict(family='Inter, -apple-system, sans-serif', color='#64748B', size=12),
    margin=dict(l=40, r=20, t=40, b=40),
    xaxis=dict(gridcolor='rgba(255,255,255,0.04)', zerolinecolor='rgba(255,255,255,0.04)'),
    yaxis=dict(gridcolor='rgba(255,255,255,0.04)', zerolinecolor='rgba(255,255,255,0.04)'),
    legend=dict(bgcolor='rgba(0,0,0,0)', font=dict(size=11, color='#64748B')),
    hoverlabel=dict(bgcolor='#1a1b26', font_size=13, font_family='Inter'),
)


# ── CSS Loading ───────────────────────────────────────────────

def load_css():
    import streamlit as st
    css_path = Path(__file__).parent / "style.css"
    if css_path.exists():
        with open(css_path) as f:
            st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)


# ── Data Loading ──────────────────────────────────────────────

def load_data(data_dir=None):
    if data_dir is None:
        data_dir = PROJECT_ROOT / "data" / "demo"
    else:
        data_dir = Path(data_dir)
    data = {}
    data["search_terms"] = pd.read_csv(data_dir / "search_terms_daily.csv", parse_dates=["date"])
    data["campaigns"] = pd.read_csv(data_dir / "campaigns.csv")
    data["product_families"] = pd.read_csv(data_dir / "product_families.csv")
    return data


def load_targets():
    targets_path = PROJECT_ROOT / "config" / "targets.json"
    with open(targets_path) as f:
        raw = json.load(f)
    return raw["product_families"]


def load_defaults():
    targets_path = PROJECT_ROOT / "config" / "targets.json"
    with open(targets_path) as f:
        raw = json.load(f)
    return raw.get("defaults", {})


def save_targets(targets, defaults=None):
    targets_path = PROJECT_ROOT / "config" / "targets.json"
    payload = {"product_families": targets}
    if defaults:
        payload["defaults"] = defaults
    with open(targets_path, "w") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)


def get_recommendations(data, targets, defaults=None):
    engine = RuleEngine(targets, defaults)
    return engine.run(data["search_terms"])


# ── HTML Generators ───────────────────────────────────────────

def kpi_card_html(value, label, color_class="purple", sublabel="", pulse=False):
    pulse_html = '<span class="pulse-dot"></span>' if pulse else ''
    sub_html = f'<div class="kpi-sublabel">{sublabel}</div>' if sublabel else ''
    return f'''<div class="kpi-card {color_class}">
        <div class="kpi-value">{value}{pulse_html}</div>
        <div class="kpi-label">{label}</div>
        {sub_html}
    </div>'''


def severity_badge_html(severity_str):
    info = SEVERITY_MAP.get(severity_str, SEVERITY_MAP["info"])
    return f'<span class="badge {info["badge_class"]}">{info["label"]}</span>'


def action_tag_html(action_str):
    info = ACTION_DISPLAY.get(action_str, {"label": action_str, "tag_class": "info"})
    return f'<span class="action-tag {info["tag_class"]}">{info["label"]}</span>'


def campaign_type_badge_html(ct):
    color = CAMPAIGN_TYPE_COLORS.get(ct, "#64748B")
    return f'<span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:600;background:{color}22;color:{color};border:1px solid {color}44;">{ct}</span>'


def confidence_bar_html(score):
    pct = int(score)
    if pct >= 80:
        color = COLORS["success"]
    elif pct >= 60:
        color = COLORS["warning"]
    else:
        color = COLORS["danger"]
    return f'''<span class="confidence-bar"><span class="confidence-fill" style="width:{pct}%;background:{color}"></span></span><span style="font-size:12px;color:{COLORS['text_secondary']}">{pct}%</span>'''


def priority_badge_html(priority):
    cls = f"priority-{priority.lower()}"
    return f'<span class="{cls}">{priority.upper()}</span>'


def format_currency(val):
    if val is None:
        return "—"
    return f"${val:,.2f}"


def format_currency_short(val):
    if val is None:
        return "—"
    if val >= 1000:
        return f"${val:,.0f}"
    return f"${val:,.2f}"


def bid_change_html(current, recommended, change):
    if recommended is None or change is None:
        return "—"
    if change < 0:
        color = COLORS["danger"]
        sign = ""
    elif change > 0:
        color = COLORS["success"]
        sign = "+"
    else:
        return f"${current:.2f}"
    return f'<span style="color:{COLORS["text_muted"]}">${current:.2f}</span> → <span style="color:{color};font-weight:500">${recommended:.2f}</span> <span style="font-size:11px;color:{color}">({sign}${abs(change):.2f})</span>'


def get_plotly_layout(**overrides):
    layout = dict(PLOTLY_LAYOUT)
    layout.update(overrides)
    return layout


def get_health_status(cpa, target_cpa):
    if cpa is None or target_cpa is None:
        return "warning"
    if cpa <= target_cpa:
        return "good"
    elif cpa <= target_cpa * 1.3:
        return "warning"
    else:
        return "critical"


def render_breadcrumb(crumbs):
    """crumbs is a list of (label, view, state_updates) tuples. Last one is current."""
    parts = []
    for i, crumb in enumerate(crumbs):
        if i > 0:
            parts.append('<span class="crumb-separator">›</span>')
        if i == len(crumbs) - 1:
            parts.append(f'<span class="crumb-current">{crumb[0]}</span>')
        else:
            parts.append(f'<span class="crumb-link">{crumb[0]}</span>')
    return f'<div class="breadcrumb">{"".join(parts)}</div>'


def get_product_families_from_data(data, targets):
    """Get list of product families from campaigns data."""
    campaigns_df = data["campaigns"]
    return sorted(campaigns_df["product_family"].unique().tolist())


def get_product_summary(data, recommendations, product_family, targets):
    """Get summary KPIs for a product family."""
    df = data["search_terms"]
    campaigns_df = data["campaigns"]
    max_date = df["date"].max()

    pf_campaigns = campaigns_df[campaigns_df["product_family"] == product_family]
    pf_campaign_names = pf_campaigns["campaign_name"].tolist()
    pf_df = df[df["campaign_name"].isin(pf_campaign_names)]

    d1 = pf_df[pf_df["date"] >= max_date]
    d7 = pf_df[pf_df["date"] >= max_date - pd.Timedelta(days=7)]
    d30 = pf_df[pf_df["date"] >= max_date - pd.Timedelta(days=30)]

    spend_1d = d1["spend"].sum()
    orders_1d = int(d1["orders"].sum())
    sales_1d = d1["sales"].sum()
    spend_7d = d7["spend"].sum()
    orders_7d = int(d7["orders"].sum())
    sales_7d = d7["sales"].sum()
    spend_30d = d30["spend"].sum()
    orders_30d = int(d30["orders"].sum())
    sales_30d = d30["sales"].sum()

    cpa_1d = spend_1d / orders_1d if orders_1d > 0 else None
    cpa_7d = spend_7d / orders_7d if orders_7d > 0 else None
    cpa_30d = spend_30d / orders_30d if orders_30d > 0 else None
    acos_7d = (spend_7d / sales_7d * 100) if sales_7d > 0 else None

    target_config = targets.get(product_family, {})
    target_cpa = target_config.get("target_cpa", 10.0)

    # Previous 7d CPA for trend
    d7_prev = pf_df[(pf_df["date"] >= max_date - pd.Timedelta(days=14)) & (pf_df["date"] < max_date - pd.Timedelta(days=7))]
    spend_7d_prev = d7_prev["spend"].sum()
    orders_7d_prev = int(d7_prev["orders"].sum())
    cpa_7d_prev = spend_7d_prev / orders_7d_prev if orders_7d_prev > 0 else None

    cpa_trend = None
    if cpa_7d is not None and cpa_7d_prev is not None and cpa_7d_prev > 0:
        cpa_trend = "up" if cpa_7d > cpa_7d_prev else "down"

    # Budget utilization
    pf_budgets = pf_campaigns["daily_budget"].sum()
    avg_daily_spend = d7["spend"].sum() / 7 if len(d7) > 0 else 0
    budget_util = (avg_daily_spend / pf_budgets * 100) if pf_budgets > 0 else 0

    pf_recs = [r for r in recommendations if r.product_family == product_family]
    critical_recs = [r for r in pf_recs if r.severity.value == "critical"]
    warning_recs = [r for r in pf_recs if r.severity.value == "warning"]

    health = get_health_status(cpa_7d, target_cpa)

    return {
        "product_family": product_family,
        "num_campaigns": len(pf_campaigns),
        "spend_1d": spend_1d, "orders_1d": orders_1d, "sales_1d": sales_1d,
        "spend_7d": spend_7d, "orders_7d": orders_7d, "sales_7d": sales_7d,
        "spend_30d": spend_30d, "orders_30d": orders_30d, "sales_30d": sales_30d,
        "cpa_1d": cpa_1d, "cpa_7d": cpa_7d, "cpa_30d": cpa_30d,
        "acos_7d": acos_7d,
        "cpa_trend": cpa_trend,
        "target_cpa": target_cpa,
        "health": health,
        "budget_util": budget_util,
        "total_recs": len(pf_recs),
        "critical_recs": len(critical_recs),
        "warning_recs": len(warning_recs),
        "priority": target_config.get("priority", "medium"),
    }


def get_campaign_summary(data, recommendations, campaign_id, targets):
    """Get summary KPIs for a campaign."""
    df = data["search_terms"]
    campaigns_df = data["campaigns"]
    max_date = df["date"].max()

    camp_row = campaigns_df[campaigns_df["campaign_id"] == campaign_id]
    if len(camp_row) == 0:
        return None
    camp_info = camp_row.iloc[0]
    campaign_name = camp_info["campaign_name"]
    product_family = camp_info["product_family"]
    campaign_type = camp_info["campaign_type"]
    match_type = camp_info.get("match_type", "")
    daily_budget = camp_info["daily_budget"]
    status = camp_info.get("status", "active")

    camp_df = df[df["campaign_id"] == campaign_id]
    d1 = camp_df[camp_df["date"] >= max_date]
    d7 = camp_df[camp_df["date"] >= max_date - pd.Timedelta(days=7)]
    d30 = camp_df[camp_df["date"] >= max_date - pd.Timedelta(days=30)]

    spend_1d, orders_1d, clicks_1d = d1["spend"].sum(), int(d1["orders"].sum()), int(d1["clicks"].sum())
    sales_1d = d1["sales"].sum()
    spend_7d, orders_7d, clicks_7d = d7["spend"].sum(), int(d7["orders"].sum()), int(d7["clicks"].sum())
    sales_7d = d7["sales"].sum()
    spend_30d, orders_30d, clicks_30d = d30["spend"].sum(), int(d30["orders"].sum()), int(d30["clicks"].sum())
    sales_30d = d30["sales"].sum()

    cpa_1d = spend_1d / orders_1d if orders_1d > 0 else None
    cpa_7d = spend_7d / orders_7d if orders_7d > 0 else None
    cpa_30d = spend_30d / orders_30d if orders_30d > 0 else None
    acos_1d = (spend_1d / sales_1d * 100) if sales_1d > 0 else None
    acos_7d = (spend_7d / sales_7d * 100) if sales_7d > 0 else None
    acos_30d = (spend_30d / sales_30d * 100) if sales_30d > 0 else None

    avg_daily_spend = spend_7d / 7 if spend_7d > 0 else 0
    budget_util = (avg_daily_spend / daily_budget * 100) if daily_budget > 0 else 0

    target_config = targets.get(product_family, {})
    target_cpa = target_config.get("target_cpa", 10.0)

    camp_recs = [r for r in recommendations if r.campaign == campaign_name]
    health = get_health_status(cpa_7d, target_cpa)

    return {
        "campaign_id": campaign_id,
        "campaign_name": campaign_name,
        "product_family": product_family,
        "campaign_type": campaign_type,
        "match_type": match_type,
        "daily_budget": daily_budget,
        "status": status,
        "spend_1d": spend_1d, "orders_1d": orders_1d, "clicks_1d": clicks_1d, "sales_1d": sales_1d,
        "spend_7d": spend_7d, "orders_7d": orders_7d, "clicks_7d": clicks_7d, "sales_7d": sales_7d,
        "spend_30d": spend_30d, "orders_30d": orders_30d, "clicks_30d": clicks_30d, "sales_30d": sales_30d,
        "cpa_1d": cpa_1d, "cpa_7d": cpa_7d, "cpa_30d": cpa_30d,
        "acos_1d": acos_1d, "acos_7d": acos_7d, "acos_30d": acos_30d,
        "budget_util": budget_util,
        "target_cpa": target_cpa,
        "health": health,
        "total_recs": len(camp_recs),
        "recommendations": camp_recs,
    }


def get_keyword_detail(data, recommendations, keyword, campaign_name):
    """Get full waterfall data for a keyword."""
    df = data["search_terms"]
    max_date = df["date"].max()

    kw_df = df[(df["keyword"] == keyword) & (df["campaign_name"] == campaign_name)]
    if len(kw_df) == 0:
        return None

    d1 = kw_df[kw_df["date"] >= max_date]
    d7 = kw_df[kw_df["date"] >= max_date - pd.Timedelta(days=7)]
    d30 = kw_df[kw_df["date"] >= max_date - pd.Timedelta(days=30)]
    d_all = kw_df

    def layer_stats(subset):
        return {
            "clicks": int(subset["clicks"].sum()),
            "spend": subset["spend"].sum(),
            "orders": int(subset["orders"].sum()),
            "sales": subset["sales"].sum(),
            "impressions": int(subset["impressions"].sum()),
            "cpa": round(subset["spend"].sum() / subset["orders"].sum(), 2) if subset["orders"].sum() > 0 else None,
        }

    current_bid = kw_df["bid"].iloc[-1] if "bid" in kw_df.columns else 0
    match_type = kw_df["match_type"].iloc[0] if "match_type" in kw_df.columns else ""
    product_family = kw_df["product_family"].iloc[0] if "product_family" in kw_df.columns else ""
    tos = kw_df["top_of_search_pct"].mean() if "top_of_search_pct" in kw_df.columns else None
    is_protected = any(bt in keyword.lower() for bt in ["dr brace", "drbrace"])

    # Find recommendation
    rec = None
    for r in recommendations:
        if r.keyword == keyword and r.campaign == campaign_name:
            rec = r
            break

    return {
        "keyword": keyword,
        "campaign_name": campaign_name,
        "product_family": product_family,
        "match_type": match_type,
        "current_bid": current_bid,
        "top_of_search_pct": tos,
        "is_protected": is_protected,
        "layers": {
            "1d": layer_stats(d1),
            "7d": layer_stats(d7),
            "30d": layer_stats(d30),
            "lifetime": layer_stats(d_all),
        },
        "recommendation": rec,
        "daily_data": kw_df[["date", "spend", "orders", "clicks", "impressions", "sales"]].sort_values("date"),
    }


def render_waterfall(keyword_detail, target_cpa):
    """Render waterfall visualization HTML."""
    layers = keyword_detail["layers"]
    rec = keyword_detail["recommendation"]
    active_layer = rec.time_layer if rec else None

    layer_config = [
        ("1d", "Yesterday", layers["1d"]),
        ("7d", "Last 7 Days", layers["7d"]),
        ("30d", "Last 30 Days", layers["30d"]),
        ("lifetime", "Lifetime", layers["lifetime"]),
    ]

    html = ""
    for layer_key, layer_name, stats in layer_config:
        is_active = "active" if layer_key == active_layer else ""
        cpa_str = f"${stats['cpa']:.2f}" if stats["cpa"] else "—"

        # Status
        if stats["clicks"] >= 2 and stats["orders"] == 0 and stats["spend"] > 0:
            status = f'⚠️ Flagged ({stats["clicks"]} clicks, 0 orders)'
        elif stats["cpa"] and stats["cpa"] > target_cpa:
            status = f'⚠️ CPA ${stats["cpa"]:.2f} above target ${target_cpa:.2f}'
        elif stats["cpa"] and stats["cpa"] <= target_cpa:
            status = f'✅ CPA within target'
        elif stats["clicks"] == 0:
            status = 'ℹ️ No data'
        else:
            status = 'ℹ️ Insufficient orders for CPA'

        html += f'''<div class="waterfall-layer {is_active}">
            <div class="layer-title">Layer — {layer_name}</div>
            <div class="layer-data">
                Clicks: {stats["clicks"]} · Spend: ${stats["spend"]:.2f} · Orders: {stats["orders"]} · CPA: {cpa_str}<br>
                Status: {status}
            </div>
        </div>'''

    return html


def get_target_for_campaign(campaign_name, targets):
    for family, config in targets.items():
        if family.lower() in campaign_name.lower():
            return {**config, "product_family": family}
    return {"target_cpa": 10.0, "target_acos": 25.0, "product_family": "Unknown", "monthly_budget": 0, "priority": "low"}
