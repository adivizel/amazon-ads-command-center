import streamlit as st
import plotly.graph_objects as go
import pandas as pd
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent))

from utils import (
    load_data, load_targets, load_defaults, get_recommendations,
    kpi_card_html, severity_badge_html, action_tag_html,
    campaign_type_badge_html, confidence_bar_html, bid_change_html,
    format_currency, get_plotly_layout, render_breadcrumb,
    get_product_summary, get_campaign_summary, get_keyword_detail,
    get_health_status, render_waterfall, get_product_families_from_data,
    SEVERITY_MAP, ACTION_DISPLAY, COLORS, CHART_PALETTE, CAMPAIGN_TYPE_COLORS,
)
from engine.models import Severity, ActionType


def _init_state():
    if "current_view" not in st.session_state:
        st.session_state.current_view = "portfolio"
    if "selected_product" not in st.session_state:
        st.session_state.selected_product = None
    if "selected_campaign" not in st.session_state:
        st.session_state.selected_campaign = None
    if "selected_campaign_name" not in st.session_state:
        st.session_state.selected_campaign_name = None
    if "selected_keyword" not in st.session_state:
        st.session_state.selected_keyword = None


def _load_all():
    data = load_data()
    targets = load_targets()
    defaults = load_defaults()
    recs = get_recommendations(data, targets, defaults)
    return data, targets, defaults, recs


def render():
    _init_state()
    view = st.session_state.current_view

    if view == "portfolio":
        portfolio_overview()
    elif view == "product":
        product_view()
    elif view == "campaign":
        campaign_view()
    elif view == "keyword":
        keyword_detail_view()
    else:
        portfolio_overview()


# ═══════════════════════════════════════════════════════════════
# 1. PORTFOLIO OVERVIEW
# ═══════════════════════════════════════════════════════════════
def portfolio_overview():
    data, targets, defaults, recs = _load_all()
    df = data["search_terms"]
    max_date = df["date"].max()

    st.markdown('<div class="page-title">Portfolio Overview</div>', unsafe_allow_html=True)
    st.markdown('<div class="page-subtitle">Your Dr. Brace advertising at a glance</div>', unsafe_allow_html=True)

    # Alert bar
    kw_recs = [r for r in recs if r.action not in (ActionType.BUDGET_INCREASE, ActionType.BUDGET_DECREASE, ActionType.STABLE)]
    critical_count = sum(1 for r in kw_recs if r.severity == Severity.CRITICAL)
    warning_count = sum(1 for r in kw_recs if r.severity == Severity.WARNING)
    actionable = critical_count + warning_count

    if critical_count > 0:
        waste_est = sum(r.spend_7d / 7 for r in kw_recs if r.severity == Severity.CRITICAL)
        st.markdown(f'''<div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:14px 20px;margin-bottom:20px;color:#EF4444;font-size:14px;">
            ⚠️ <strong>{critical_count} critical</strong> + {warning_count} warning actions need attention · ~${waste_est:,.0f}/day potential waste
        </div>''', unsafe_allow_html=True)

    # KPI Row
    d1 = df[df["date"] >= max_date]
    total_spend_1d = d1["spend"].sum()
    total_orders_1d = int(d1["orders"].sum())
    overall_cpa = total_spend_1d / total_orders_1d if total_orders_1d > 0 else 0
    active_campaigns = data["campaigns"][data["campaigns"]["status"] == "active"].shape[0]
    open_recs = len([r for r in recs if r.action not in (ActionType.STABLE,)])

    cols = st.columns(5)
    with cols[0]:
        st.markdown(kpi_card_html(f"${total_spend_1d:,.0f}", "Daily Spend (Yesterday)", "purple"), unsafe_allow_html=True)
    with cols[1]:
        st.markdown(kpi_card_html(str(total_orders_1d), "Orders (Yesterday)", "green"), unsafe_allow_html=True)
    with cols[2]:
        avg_target = sum(t.get("target_cpa", 10) for t in targets.values()) / len(targets) if targets else 10
        cpa_color = "green" if overall_cpa <= avg_target else "red"
        arrow = "↑" if overall_cpa > avg_target else "↓"
        st.markdown(kpi_card_html(f"${overall_cpa:.2f}", "Overall CPA", cpa_color, sublabel=f"{arrow} vs ${avg_target:.0f} target"), unsafe_allow_html=True)
    with cols[3]:
        st.markdown(kpi_card_html(str(active_campaigns), "Active Campaigns", "blue"), unsafe_allow_html=True)
    with cols[4]:
        rec_color = "red" if actionable > 10 else "yellow" if actionable > 0 else "green"
        st.markdown(kpi_card_html(str(open_recs), "Open Recommendations", rec_color, pulse=actionable > 10), unsafe_allow_html=True)

    st.markdown("<div style='height:24px'></div>", unsafe_allow_html=True)

    # Product Family Cards
    st.markdown('<div style="font-size:16px;font-weight:600;color:#94a3b8;margin-bottom:16px;">Product Families</div>', unsafe_allow_html=True)

    families = get_product_families_from_data(data, targets)
    # Show in rows of 3
    for row_start in range(0, len(families), 3):
        row_families = families[row_start:row_start + 3]
        cols = st.columns(3)
        for i, pf in enumerate(row_families):
            summary = get_product_summary(data, recs, pf, targets)
            with cols[i]:
                health_dot = f'<span class="health-{summary["health"]}"></span>'
                cpa_1d_str = f"${summary['cpa_1d']:.2f}" if summary["cpa_1d"] else "—"
                trend_arrow = ""
                if summary["cpa_trend"] == "up":
                    trend_arrow = '<span style="color:#EF4444;font-size:12px;"> ↑</span>'
                elif summary["cpa_trend"] == "down":
                    trend_arrow = '<span style="color:#00D26A;font-size:12px;"> ↓</span>'

                rec_badge = ""
                if summary["critical_recs"] > 0:
                    rec_badge = f'<span class="badge badge-critical" style="margin-left:8px;">{summary["critical_recs"]} critical</span>'
                elif summary["warning_recs"] > 0:
                    rec_badge = f'<span class="badge badge-warning" style="margin-left:8px;">{summary["warning_recs"]} warnings</span>'

                st.markdown(f'''<div class="product-card">
                    <div class="product-name">{health_dot}{pf}</div>
                    <div class="product-subtitle">{summary["num_campaigns"]} campaigns · Target CPA ${summary["target_cpa"]:.0f}</div>
                    <div style="height:16px"></div>
                    <div style="display:flex;gap:24px;">
                        <div><div class="product-metric">${summary["spend_1d"]:,.0f}</div><div class="product-metric-label">Spend</div></div>
                        <div><div class="product-metric">{summary["orders_1d"]}</div><div class="product-metric-label">Orders</div></div>
                        <div><div class="product-metric">{cpa_1d_str}{trend_arrow}</div><div class="product-metric-label">CPA</div></div>
                    </div>
                    <div style="height:12px"></div>
                    <div style="font-size:12px;color:#64748B;">7d CPA: ${summary["cpa_7d"]:.2f if summary["cpa_7d"] else 0:.2f}{trend_arrow} · {summary["total_recs"]} recs {rec_badge}</div>
                </div>''', unsafe_allow_html=True)

                if st.button(f"View {pf}", key=f"pf_btn_{pf}", use_container_width=True):
                    st.session_state.current_view = "product"
                    st.session_state.selected_product = pf
                    st.rerun()


# ═══════════════════════════════════════════════════════════════
# 2. PRODUCT VIEW
# ═══════════════════════════════════════════════════════════════
def product_view():
    data, targets, defaults, recs = _load_all()
    pf = st.session_state.selected_product

    if pf is None:
        st.session_state.current_view = "portfolio"
        st.rerun()
        return

    summary = get_product_summary(data, recs, pf, targets)

    # Breadcrumb
    bc_html = render_breadcrumb([("⚡ Portfolio", "portfolio", {}), (pf, None, {})])
    st.markdown(bc_html, unsafe_allow_html=True)

    # Back button
    if st.button("← Back to Portfolio", key="back_to_portfolio"):
        st.session_state.current_view = "portfolio"
        st.session_state.selected_product = None
        st.rerun()

    health_dot = f'<span class="health-{summary["health"]}"></span>'
    st.markdown(f'<div class="page-title">{health_dot}{pf}</div>', unsafe_allow_html=True)
    st.markdown(f'<div class="page-subtitle">Target CPA: ${summary["target_cpa"]:.2f} · {summary["num_campaigns"]} campaigns · Priority: {summary["priority"]}</div>', unsafe_allow_html=True)

    # KPI Row
    cols = st.columns(5)
    periods = [
        ("1d", summary["spend_1d"], summary["orders_1d"], summary["cpa_1d"]),
        ("7d", summary["spend_7d"], summary["orders_7d"], summary["cpa_7d"]),
        ("30d", summary["spend_30d"], summary["orders_30d"], summary["cpa_30d"]),
    ]
    with cols[0]:
        spend_str = " / ".join([f"${p[1]:,.0f}" for p in periods])
        st.markdown(kpi_card_html(f"${summary['spend_7d']:,.0f}", "Spend (7d)", "purple", sublabel=f"1d: ${summary['spend_1d']:,.0f} · 30d: ${summary['spend_30d']:,.0f}"), unsafe_allow_html=True)
    with cols[1]:
        st.markdown(kpi_card_html(str(summary["orders_7d"]), "Orders (7d)", "green", sublabel=f"1d: {summary['orders_1d']} · 30d: {summary['orders_30d']}"), unsafe_allow_html=True)
    with cols[2]:
        cpa7_str = f"${summary['cpa_7d']:.2f}" if summary["cpa_7d"] else "—"
        cpa_color = "green" if summary["health"] == "good" else "red" if summary["health"] == "critical" else "yellow"
        st.markdown(kpi_card_html(cpa7_str, "CPA (7d)", cpa_color, sublabel=f"Target: ${summary['target_cpa']:.2f}"), unsafe_allow_html=True)
    with cols[3]:
        acos_str = f"{summary['acos_7d']:.1f}%" if summary["acos_7d"] else "—"
        st.markdown(kpi_card_html(acos_str, "ACoS (7d)", "blue"), unsafe_allow_html=True)
    with cols[4]:
        st.markdown(kpi_card_html(f"{summary['budget_util']:.0f}%", "Budget Util", "purple"), unsafe_allow_html=True)

    st.markdown("<div style='height:24px'></div>", unsafe_allow_html=True)

    # Tabs
    tab_campaigns, tab_recs, tab_perf = st.tabs(["Campaigns", f"Recommendations ({summary['total_recs']})", "Performance"])

    with tab_campaigns:
        _render_product_campaigns(data, recs, pf, targets)

    with tab_recs:
        _render_product_recommendations(recs, pf, targets)

    with tab_perf:
        _render_product_performance(data, pf, targets)


def _render_product_campaigns(data, recs, product_family, targets):
    campaigns_df = data["campaigns"]
    pf_camps = campaigns_df[campaigns_df["product_family"] == product_family].copy()

    # Get summaries for sorting
    camp_summaries = []
    for _, row in pf_camps.iterrows():
        s = get_campaign_summary(data, recs, row["campaign_id"], targets)
        if s:
            camp_summaries.append(s)

    # Sort: campaigns with issues first, then by spend desc
    camp_summaries.sort(key=lambda c: (0 if c["health"] == "critical" else 1 if c["health"] == "warning" else 2, -c["spend_7d"]))

    if not camp_summaries:
        st.markdown('<div class="surface-card" style="text-align:center;padding:48px;color:#475569;">No campaigns found.</div>', unsafe_allow_html=True)
        return

    for cs in camp_summaries:
        ct_badge = campaign_type_badge_html(cs["campaign_type"])
        health_dot = f'<span class="health-{cs["health"]}"></span>'
        cpa_1d_str = f"${cs['cpa_1d']:.2f}" if cs["cpa_1d"] else "—"
        budget_pct = min(cs["budget_util"], 100)
        bar_color = "#00D26A" if cs["health"] == "good" else "#EF4444" if cs["health"] == "critical" else "#FBBF24"

        rec_count = cs["total_recs"]
        rec_badge_html = f'<span class="badge badge-warning" style="margin-left:8px;">{rec_count}</span>' if rec_count > 0 else ""

        st.markdown(f'''<div class="campaign-row">
            <div style="flex:1;">
                <div style="display:flex;align-items:center;gap:8px;">
                    {health_dot}{ct_badge}
                    <span style="font-weight:500;color:#F1F5F9;">{cs["campaign_name"]}</span>
                    {rec_badge_html}
                </div>
                <div style="font-size:12px;color:#64748B;margin-top:4px;">
                    Match: {cs["match_type"]} · Status: <span class="status-{"active" if cs["status"] == "active" else "paused"}">{cs["status"]}</span>
                </div>
            </div>
            <div style="display:flex;gap:24px;align-items:center;">
                <div class="mini-stat"><div class="mini-value" style="font-size:14px;">${cs["spend_1d"]:,.2f}</div><div class="mini-label">Spend</div></div>
                <div class="mini-stat"><div class="mini-value" style="font-size:14px;">{cs["orders_1d"]}</div><div class="mini-label">Orders</div></div>
                <div class="mini-stat"><div class="mini-value" style="font-size:14px;">{cpa_1d_str}</div><div class="mini-label">CPA</div></div>
                <div style="width:80px;">
                    <div style="font-size:11px;color:#64748B;margin-bottom:4px;">${cs["daily_budget"]:.0f}/day · {cs["budget_util"]:.0f}%</div>
                    <div style="width:100%;height:4px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;">
                        <div style="width:{budget_pct}%;height:100%;background:{bar_color};border-radius:2px;"></div>
                    </div>
                </div>
            </div>
        </div>''', unsafe_allow_html=True)

        if st.button(f"Open {cs['campaign_name']}", key=f"camp_btn_{cs['campaign_id']}", use_container_width=True):
            st.session_state.current_view = "campaign"
            st.session_state.selected_campaign = cs["campaign_id"]
            st.session_state.selected_campaign_name = cs["campaign_name"]
            st.rerun()


def _render_product_recommendations(recs, product_family, targets):
    pf_recs = [r for r in recs if r.product_family == product_family and r.action != ActionType.STABLE]
    if not pf_recs:
        st.markdown('<div class="surface-card" style="text-align:center;padding:48px;color:#475569;">No active recommendations.</div>', unsafe_allow_html=True)
        return

    header = """<div class="table-container"><table class="data-table">
    <thead><tr>
        <th>Status</th><th>Type</th><th>Keyword</th><th>Spend (7d)</th><th>CPA (7d)</th><th>Action</th><th>Conf</th>
    </tr></thead><tbody>"""
    rows = []
    for r in pf_recs[:50]:
        badge = severity_badge_html(r.severity.value)
        ct = campaign_type_badge_html(r.campaign_type)
        action = action_tag_html(r.action.value)
        conf = confidence_bar_html(r.confidence_score)
        cpa_str = f"${r.cpa_7d:.2f}" if r.cpa_7d else "—"
        target_cpa = targets.get(r.product_family, {}).get("target_cpa", 10)
        cpa_class = "cpa-good" if r.cpa_7d and r.cpa_7d <= target_cpa else "cpa-bad"
        rows.append(f'<tr><td>{badge}</td><td>{ct}</td><td style="font-weight:500;color:#F1F5F9;">{r.keyword}</td><td class="mono">${r.spend_7d:,.2f}</td><td class="mono {cpa_class}">{cpa_str}</td><td>{action}</td><td>{conf}</td></tr>')

    st.markdown(header + "\n".join(rows) + "</tbody></table></div>", unsafe_allow_html=True)


def _render_product_performance(data, product_family, targets):
    df = data["search_terms"]
    campaigns_df = data["campaigns"]
    max_date = df["date"].max()

    pf_camps = campaigns_df[campaigns_df["product_family"] == product_family]["campaign_name"].tolist()
    pf_df = df[df["campaign_name"].isin(pf_camps)]
    d30 = pf_df[pf_df["date"] >= max_date - pd.Timedelta(days=30)]

    daily = d30.groupby("date").agg({"spend": "sum", "sales": "sum", "orders": "sum"}).reset_index().sort_values("date")

    target_cpa = targets.get(product_family, {}).get("target_cpa", 10)

    # Spend vs Sales
    st.markdown('<div class="chart-card"><div class="chart-title">Spend vs Revenue · 30 Days</div>', unsafe_allow_html=True)
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=daily["date"], y=daily["sales"], name="Revenue", fill="tozeroy",
        fillcolor="rgba(0,210,106,0.08)", line=dict(color="#00D26A", width=2)))
    fig.add_trace(go.Scatter(x=daily["date"], y=daily["spend"], name="Spend", fill="tozeroy",
        fillcolor="rgba(108,92,231,0.08)", line=dict(color="#6C5CE7", width=2)))
    fig.update_layout(**get_plotly_layout(height=300, xaxis=dict(tickformat="%b %d"), yaxis=dict(tickprefix="$")))
    st.plotly_chart(fig, use_container_width=True, config={"displayModeBar": False})
    st.markdown('</div>', unsafe_allow_html=True)

    # CPA trend
    st.markdown('<div class="chart-card"><div class="chart-title">CPA Trend · 30 Days</div>', unsafe_allow_html=True)
    daily["cpa"] = daily.apply(lambda x: x["spend"] / x["orders"] if x["orders"] > 0 else None, axis=1)
    daily_cpa = daily.dropna(subset=["cpa"])
    fig2 = go.Figure()
    fig2.add_trace(go.Scatter(x=daily_cpa["date"], y=daily_cpa["cpa"], name="CPA",
        line=dict(color="#6C5CE7", width=2), fill="tozeroy", fillcolor="rgba(108,92,231,0.05)"))
    fig2.add_hline(y=target_cpa, line_dash="dash", line_color="#EF4444", line_width=1,
        annotation_text=f"Target ${target_cpa}", annotation_position="right", annotation_font_color="#EF4444")
    fig2.update_layout(**get_plotly_layout(height=250, xaxis=dict(tickformat="%b %d"), yaxis=dict(tickprefix="$")))
    st.plotly_chart(fig2, use_container_width=True, config={"displayModeBar": False})
    st.markdown('</div>', unsafe_allow_html=True)


# ═══════════════════════════════════════════════════════════════
# 3. CAMPAIGN VIEW
# ═══════════════════════════════════════════════════════════════
def campaign_view():
    data, targets, defaults, recs = _load_all()
    campaign_id = st.session_state.selected_campaign
    pf = st.session_state.selected_product

    if campaign_id is None:
        st.session_state.current_view = "product"
        st.rerun()
        return

    cs = get_campaign_summary(data, recs, campaign_id, targets)
    if cs is None:
        st.warning("Campaign not found.")
        return

    # Breadcrumb
    bc = render_breadcrumb([
        ("⚡ Portfolio", "portfolio", {}),
        (pf or cs["product_family"], "product", {}),
        (cs["campaign_name"], None, {}),
    ])
    st.markdown(bc, unsafe_allow_html=True)

    if st.button("← Back to Product", key="back_to_product"):
        st.session_state.current_view = "product"
        st.session_state.selected_campaign = None
        st.session_state.selected_campaign_name = None
        st.rerun()

    ct_badge = campaign_type_badge_html(cs["campaign_type"])
    st.markdown(f'<div class="page-title">{cs["campaign_name"]}</div>', unsafe_allow_html=True)
    st.markdown(f'<div class="page-subtitle">{ct_badge} · Match: {cs["match_type"]} · Target CPA: ${cs["target_cpa"]:.2f}</div>', unsafe_allow_html=True)

    # KPI Row
    cols = st.columns(5)
    with cols[0]:
        bar_color = "#00D26A" if cs["budget_util"] < 80 else "#FBBF24" if cs["budget_util"] < 95 else "#EF4444"
        st.markdown(kpi_card_html(f"${cs['daily_budget']:.0f}", "Daily Budget", "purple", sublabel=f"{cs['budget_util']:.0f}% utilized"), unsafe_allow_html=True)
    with cols[1]:
        cpa_1d = f"${cs['cpa_1d']:.2f}" if cs["cpa_1d"] else "—"
        st.markdown(kpi_card_html(cpa_1d, "CPA (Yesterday)", "green" if cs["health"] == "good" else "red"), unsafe_allow_html=True)
    with cols[2]:
        cpa_7d = f"${cs['cpa_7d']:.2f}" if cs["cpa_7d"] else "—"
        st.markdown(kpi_card_html(cpa_7d, "CPA (7d)", "green" if cs["health"] == "good" else "red", sublabel=f"Orders: {cs['orders_7d']}"), unsafe_allow_html=True)
    with cols[3]:
        acos_7d = f"{cs['acos_7d']:.1f}%" if cs["acos_7d"] else "—"
        st.markdown(kpi_card_html(acos_7d, "ACoS (7d)", "blue"), unsafe_allow_html=True)
    with cols[4]:
        st.markdown(kpi_card_html(f"${cs['spend_7d']:,.0f}", "Spend (7d)", "purple", sublabel=f"30d: ${cs['spend_30d']:,.0f}"), unsafe_allow_html=True)

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # Budget Status Card
    budget_pct = min(cs["budget_util"], 100)
    bar_color = "#00D26A" if budget_pct < 80 else "#FBBF24" if budget_pct < 95 else "#EF4444"
    budget_msg = ""
    if budget_pct > 90 and cs["health"] == "good":
        budget_msg = '<div style="color:#00D26A;margin-top:8px;font-size:13px;">💡 Good CPA with high utilization — consider increasing budget</div>'
    elif budget_pct > 90 and cs["health"] == "critical":
        budget_msg = '<div style="color:#EF4444;margin-top:8px;font-size:13px;">⚠️ High utilization with poor CPA — consider decreasing budget</div>'
    elif budget_pct > 90:
        budget_msg = '<div style="color:#FBBF24;margin-top:8px;font-size:13px;">⚠️ This campaign is hitting budget limits</div>'

    st.markdown(f'''<div class="surface-card">
        <div class="card-title">Budget Status</div>
        <div style="display:flex;align-items:center;gap:16px;">
            <div style="flex:1;">
                <div style="width:100%;height:8px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;">
                    <div style="width:{budget_pct}%;height:100%;background:{bar_color};border-radius:4px;transition:width 0.3s;"></div>
                </div>
            </div>
            <div style="color:#F1F5F9;font-weight:600;font-size:14px;">{budget_pct:.0f}%</div>
            <div style="color:#64748B;font-size:13px;">${cs["daily_budget"]:.0f}/day</div>
        </div>
        {budget_msg}
    </div>''', unsafe_allow_html=True)

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # Keywords Table
    st.markdown('<div style="font-size:16px;font-weight:600;color:#94a3b8;margin-bottom:16px;">Keywords</div>', unsafe_allow_html=True)

    df = data["search_terms"]
    max_date = df["date"].max()
    camp_df = df[df["campaign_id"] == campaign_id]
    d7 = camp_df[camp_df["date"] >= max_date - pd.Timedelta(days=7)]

    # Aggregate by keyword
    kw_stats = d7.groupby("keyword").agg({
        "impressions": "sum", "clicks": "sum", "spend": "sum",
        "orders": "sum", "sales": "sum",
    }).reset_index()

    # Get bids and match types
    kw_meta = camp_df.drop_duplicates("keyword")[["keyword", "bid", "match_type"]].copy()
    if "top_of_search_pct" in camp_df.columns:
        kw_tos = camp_df.groupby("keyword")["top_of_search_pct"].mean().reset_index()
        kw_meta = kw_meta.merge(kw_tos, on="keyword", how="left")
    kw_stats = kw_stats.merge(kw_meta, on="keyword", how="left")

    kw_stats["cpa"] = kw_stats.apply(lambda x: x["spend"] / x["orders"] if x["orders"] > 0 else None, axis=1)
    kw_stats["acos"] = kw_stats.apply(lambda x: (x["spend"] / x["sales"] * 100) if x["sales"] > 0 else None, axis=1)

    # Build recs lookup
    camp_name = cs["campaign_name"]
    rec_lookup = {}
    for r in recs:
        if r.campaign == camp_name:
            rec_lookup[r.keyword] = r

    # Sort: critical first, then spend desc
    def sort_key(row):
        r = rec_lookup.get(row["keyword"])
        if r and r.severity == Severity.CRITICAL:
            return (0, -row["spend"])
        elif r and r.severity == Severity.WARNING:
            return (1, -row["spend"])
        return (2, -row["spend"])

    kw_stats["_sort"] = kw_stats.apply(sort_key, axis=1)
    kw_stats = kw_stats.sort_values("_sort").drop(columns=["_sort"])

    target_cpa = cs["target_cpa"]

    header = """<div class="table-container"><table class="data-table">
    <thead><tr>
        <th>Keyword</th><th>Match</th><th>Bid</th><th>Impr (7d)</th><th>Clicks (7d)</th><th>Spend (7d)</th><th>Orders (7d)</th><th>CPA (7d)</th><th>ACoS (7d)</th><th>Action</th>
    </tr></thead><tbody>"""

    rows_html = []
    for _, row in kw_stats.iterrows():
        rec = rec_lookup.get(row["keyword"])
        cpa_str = f"${row['cpa']:.2f}" if row["cpa"] else "—"
        cpa_class = ""
        if row["cpa"]:
            cpa_class = "cpa-good" if row["cpa"] <= target_cpa else "cpa-bad"
        acos_str = f"{row['acos']:.1f}%" if row["acos"] else "—"
        bid_str = f"${row['bid']:.2f}" if pd.notna(row.get("bid")) else "—"

        action_html = ""
        if rec and rec.action != ActionType.STABLE:
            action_html = f'{severity_badge_html(rec.severity.value)} {action_tag_html(rec.action.value)}'
        elif rec:
            action_html = '<span class="badge badge-stable">Stable</span>'

        row_bg = ""
        if rec and rec.severity == Severity.CRITICAL:
            row_bg = 'style="background:rgba(239,68,68,0.03);"'
        elif rec and rec.severity == Severity.WARNING:
            row_bg = 'style="background:rgba(251,191,36,0.03);"'

        rows_html.append(f'''<tr {row_bg}>
            <td style="font-weight:500;color:#F1F5F9;">{row["keyword"]}</td>
            <td style="color:#64748B;font-size:12px;">{row.get("match_type", "")}</td>
            <td class="mono">{bid_str}</td>
            <td class="mono">{int(row["impressions"]):,}</td>
            <td class="mono">{int(row["clicks"])}</td>
            <td class="mono bold-spend">${row["spend"]:,.2f}</td>
            <td class="mono">{int(row["orders"])}</td>
            <td class="mono {cpa_class}">{cpa_str}</td>
            <td class="mono">{acos_str}</td>
            <td>{action_html}</td>
        </tr>''')

    st.markdown(header + "\n".join(rows_html) + "</tbody></table></div>", unsafe_allow_html=True)

    st.markdown("<div style='height:8px'></div>", unsafe_allow_html=True)

    # Keyword click buttons
    for _, row in kw_stats.iterrows():
        if st.button(f"🔍 {row['keyword']}", key=f"kw_btn_{campaign_id}_{row['keyword']}", use_container_width=True):
            st.session_state.current_view = "keyword"
            st.session_state.selected_keyword = row["keyword"]
            st.rerun()


# ═══════════════════════════════════════════════════════════════
# 4. KEYWORD DETAIL VIEW
# ═══════════════════════════════════════════════════════════════
def keyword_detail_view():
    data, targets, defaults, recs = _load_all()
    keyword = st.session_state.selected_keyword
    campaign_name = st.session_state.selected_campaign_name
    campaign_id = st.session_state.selected_campaign
    pf = st.session_state.selected_product

    if keyword is None or campaign_name is None:
        st.session_state.current_view = "campaign"
        st.rerun()
        return

    detail = get_keyword_detail(data, recs, keyword, campaign_name)
    if detail is None:
        st.warning("Keyword data not found.")
        return

    target_cpa = targets.get(detail["product_family"], {}).get("target_cpa", 10.0)

    # Breadcrumb
    bc = render_breadcrumb([
        ("⚡ Portfolio", "portfolio", {}),
        (pf or detail["product_family"], "product", {}),
        (campaign_name, "campaign", {}),
        (f'"{keyword}"', None, {}),
    ])
    st.markdown(bc, unsafe_allow_html=True)

    if st.button("← Back to Campaign", key="back_to_campaign"):
        st.session_state.current_view = "campaign"
        st.session_state.selected_keyword = None
        st.rerun()

    protected_mark = " 🛡" if detail["is_protected"] else ""
    st.markdown(f'<div class="page-title">"{keyword}"{protected_mark}</div>', unsafe_allow_html=True)
    st.markdown(f'<div class="page-subtitle">Match: {detail["match_type"]} · Current Bid: ${detail["current_bid"]:.2f} · Top of Search: {detail["top_of_search_pct"]*100:.0f}% </div>' if detail["top_of_search_pct"] else f'<div class="page-subtitle">Match: {detail["match_type"]} · Current Bid: ${detail["current_bid"]:.2f}</div>', unsafe_allow_html=True)

    # Recommendation Card
    rec = detail["recommendation"]
    if rec and rec.action != ActionType.STABLE:
        sev = rec.severity.value
        border_color = COLORS.get({"critical": "danger", "warning": "warning", "opportunity": "success"}.get(sev, "info"), COLORS["info"])

        action_label = ACTION_DISPLAY.get(rec.action.value, {}).get("label", rec.action.value)
        bid_html = ""
        if rec.recommended_bid is not None and rec.bid_change is not None:
            sign = "+" if rec.bid_change > 0 else ""
            bid_html = f'<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin:8px 0;">{action_label}: ${rec.current_bid:.2f} → ${rec.recommended_bid:.2f} ({sign}${rec.bid_change:.2f})</div>'
        else:
            bid_html = f'<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin:8px 0;">{action_label}</div>'

        st.markdown(f'''<div class="keyword-detail-card" style="border-left:4px solid {border_color};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                    {severity_badge_html(sev)}
                    {bid_html}
                    <div style="color:#64748B;font-size:13px;margin-top:4px;">{rec.reason}</div>
                    <div style="margin-top:8px;">
                        <span style="color:#64748B;font-size:12px;">Confidence:</span> {confidence_bar_html(rec.confidence_score)}
                        <span style="color:#64748B;font-size:12px;margin-left:16px;">Layer: {rec.time_layer}</span>
                    </div>
                </div>
            </div>
        </div>''', unsafe_allow_html=True)

        bcols = st.columns(3)
        with bcols[0]:
            st.button("✓ Approve", key="approve_kw", type="primary", use_container_width=True)
        with bcols[1]:
            st.button("✗ Reject", key="reject_kw", use_container_width=True)
        with bcols[2]:
            st.button("⏭ Skip", key="skip_kw", use_container_width=True)

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # Waterfall
    st.markdown('<div style="font-size:16px;font-weight:600;color:#94a3b8;margin-bottom:16px;">Waterfall Analysis</div>', unsafe_allow_html=True)
    waterfall_html = render_waterfall(detail, target_cpa)
    st.markdown(waterfall_html, unsafe_allow_html=True)

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # Performance Chart
    daily_data = detail["daily_data"]
    if len(daily_data) > 0:
        st.markdown('<div class="chart-card"><div class="chart-title">Daily Performance · 30 Days</div>', unsafe_allow_html=True)
        fig = go.Figure()
        fig.add_trace(go.Bar(x=daily_data["date"], y=daily_data["spend"], name="Spend",
            marker=dict(color="rgba(108,92,231,0.6)", cornerradius=3),
            yaxis="y"))
        fig.add_trace(go.Scatter(x=daily_data["date"], y=daily_data["orders"], name="Orders",
            line=dict(color="#00D26A", width=2), mode="lines+markers",
            marker=dict(size=5), yaxis="y2"))
        fig.update_layout(**get_plotly_layout(
            height=250,
            xaxis=dict(tickformat="%b %d"),
            yaxis=dict(title="Spend ($)", tickprefix="$", side="left"),
            yaxis2=dict(title="Orders", overlaying="y", side="right", showgrid=False),
            legend=dict(x=0, y=1.15, orientation="h"),
        ))
        st.plotly_chart(fig, use_container_width=True, config={"displayModeBar": False})
        st.markdown('</div>', unsafe_allow_html=True)

    # Context Info
    st.markdown(f'''<div class="surface-card">
        <div class="card-title">Context</div>
        <div style="color:#94a3b8;font-size:13px;line-height:2;">
            <strong>Campaign:</strong> {campaign_name}<br>
            <strong>Product Family:</strong> {detail["product_family"]}<br>
            <strong>Target CPA:</strong> ${target_cpa:.2f}<br>
            <strong>Protected:</strong> {"Yes 🛡" if detail["is_protected"] else "No"}<br>
            <strong>Top of Search:</strong> {f'{detail["top_of_search_pct"]*100:.0f}%' if detail["top_of_search_pct"] else "N/A"}
        </div>
    </div>''', unsafe_allow_html=True)
