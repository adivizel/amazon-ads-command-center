import streamlit as st
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent))

from utils import (
    load_data, load_targets, load_defaults, get_recommendations,
    kpi_card_html, severity_badge_html, action_tag_html,
    campaign_type_badge_html, confidence_bar_html, bid_change_html,
    format_currency, SEVERITY_MAP, ACTION_DISPLAY, COLORS,
)
from engine.models import Severity, ActionType


def render():
    st.markdown('<div class="page-title">Action Center</div>', unsafe_allow_html=True)
    st.markdown('<div class="page-subtitle">Review and act on recommendations</div>', unsafe_allow_html=True)

    data = load_data()
    targets = load_targets()
    defaults = load_defaults()
    recs = get_recommendations(data, targets, defaults)

    # Separate keyword-level and budget-level
    kw_recs = [r for r in recs if r.action not in (ActionType.BUDGET_INCREASE, ActionType.BUDGET_DECREASE)]
    budget_recs = [r for r in recs if r.action in (ActionType.BUDGET_INCREASE, ActionType.BUDGET_DECREASE)]

    total = len(kw_recs)
    critical_count = sum(1 for r in kw_recs if r.severity == Severity.CRITICAL)
    warning_count = sum(1 for r in kw_recs if r.severity == Severity.WARNING)
    opp_count = sum(1 for r in kw_recs if r.severity == Severity.OPPORTUNITY)
    stable_count = sum(1 for r in kw_recs if r.severity == Severity.STABLE)

    # Estimate savings
    est_savings = 0.0
    for r in kw_recs:
        if r.action == ActionType.BID_DOWN and r.bid_change is not None and r.current_bid > 0:
            ratio = abs(r.bid_change) / r.current_bid
            est_savings += r.spend_30d * ratio
        elif r.action == ActionType.NEGATIVE_CANDIDATE:
            est_savings += r.spend_30d

    # KPI Row
    cols = st.columns(5)
    with cols[0]:
        st.markdown(kpi_card_html(str(total), "Keyword Actions", "purple"), unsafe_allow_html=True)
    with cols[1]:
        st.markdown(kpi_card_html(str(critical_count), "Critical", "red", pulse=critical_count > 0), unsafe_allow_html=True)
    with cols[2]:
        st.markdown(kpi_card_html(str(warning_count), "Warnings", "yellow"), unsafe_allow_html=True)
    with cols[3]:
        st.markdown(kpi_card_html(f"${est_savings:,.0f}", "Est. Monthly Savings", "green"), unsafe_allow_html=True)
    with cols[4]:
        st.markdown(kpi_card_html(str(len(budget_recs)), "Budget Actions", "blue"), unsafe_allow_html=True)

    st.markdown("<div style='height:24px'></div>", unsafe_allow_html=True)

    # ── Filters ───────────────────────────────────────────────
    fcol1, fcol2, fcol3, fcol4 = st.columns(4)

    # Product Family filter
    pf_options = ["All"] + sorted(set(r.product_family for r in kw_recs))
    with fcol1:
        pf_filter = st.selectbox("Product Family", pf_options, key="pf_filter")

    # Campaign Type filter
    ct_options = ["All"] + sorted(set(r.campaign_type for r in kw_recs))
    with fcol2:
        ct_filter = st.selectbox("Campaign Type", ct_options, key="ct_filter")

    # Action Type filter
    action_options = ["All", "Bid Down", "Bid Up", "Negative", "Review", "Stable"]
    action_map = {
        "Bid Down": [ActionType.BID_DOWN],
        "Bid Up": [ActionType.BID_UP, ActionType.BID_UP_NEW],
        "Negative": [ActionType.NEGATIVE_CANDIDATE],
        "Review": [ActionType.MANUAL_REVIEW],
        "Stable": [ActionType.STABLE],
    }
    with fcol3:
        action_filter = st.selectbox("Action Type", action_options, key="action_filter")

    # Severity filter
    sev_options = ["All", "Critical", "Warning", "Opportunity", "Stable"]
    sev_map = {
        "Critical": Severity.CRITICAL,
        "Warning": Severity.WARNING,
        "Opportunity": Severity.OPPORTUNITY,
        "Stable": Severity.STABLE,
    }
    with fcol4:
        sev_filter = st.selectbox("Severity", sev_options, key="sev_filter")

    # Apply filters
    filtered = kw_recs
    if pf_filter != "All":
        filtered = [r for r in filtered if r.product_family == pf_filter]
    if ct_filter != "All":
        filtered = [r for r in filtered if r.campaign_type == ct_filter]
    if action_filter != "All":
        allowed = action_map.get(action_filter, [])
        filtered = [r for r in filtered if r.action in allowed]
    if sev_filter != "All":
        sev_val = sev_map.get(sev_filter)
        if sev_val:
            filtered = [r for r in filtered if r.severity == sev_val]

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # ── Tab layout: Keywords / Budget ─────────────────────────
    tab_kw, tab_budget = st.tabs([f"Keyword Recommendations ({len(filtered)})", f"Budget Recommendations ({len(budget_recs)})"])

    with tab_kw:
        _render_keyword_table(filtered, targets)

    with tab_budget:
        _render_budget_table(budget_recs)

    # Action bar
    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)
    bar_cols = st.columns([2, 1, 1, 3])
    with bar_cols[0]:
        st.markdown(f'<div style="padding:8px 0;color:#64748B;font-size:14px;">{len(filtered)} keyword + {len(budget_recs)} budget recommendations</div>', unsafe_allow_html=True)
    with bar_cols[1]:
        st.button("✓ Approve Selected", type="primary", key="approve_btn", use_container_width=True)
    with bar_cols[2]:
        st.button("Dismiss", key="dismiss_btn", use_container_width=True)
    with bar_cols[3]:
        st.markdown('<div style="padding:8px 0;color:#475569;font-size:12px;font-style:italic;text-align:right;">Phase 1: Actions are logged but not executed</div>', unsafe_allow_html=True)


def _render_keyword_table(filtered, targets):
    if not filtered:
        st.markdown(
            '<div class="surface-card" style="text-align:center;padding:48px;color:#475569;">'
            'No recommendations match the selected filters.</div>',
            unsafe_allow_html=True
        )
        return

    header = """<div class="table-container"><table class="data-table">
    <thead><tr>
        <th>Status</th>
        <th>Type</th>
        <th>Product</th>
        <th>Campaign</th>
        <th>Keyword</th>
        <th>Spend (30d)</th>
        <th>Orders (30d)</th>
        <th>CPA (30d)</th>
        <th>Bid Change</th>
        <th>Action</th>
        <th>Conf</th>
    </tr></thead><tbody>"""

    rows_html = []
    for r in filtered[:100]:  # Cap at 100 rows for performance
        sev = r.severity.value
        badge = severity_badge_html(sev)
        ct_badge = campaign_type_badge_html(r.campaign_type)
        action = action_tag_html(r.action.value)
        conf = confidence_bar_html(r.confidence_score)

        bid_html = bid_change_html(r.current_bid, r.recommended_bid, r.bid_change)

        cpa_val = r.cpa_30d
        target_info = targets.get(r.product_family, {})
        target_cpa = target_info.get("target_cpa", 10.0)
        if cpa_val is not None:
            cpa_class = "cpa-good" if cpa_val <= target_cpa else "cpa-bad"
            cpa_str = f'<span class="{cpa_class}">${cpa_val:.2f}</span>'
        else:
            cpa_str = '<span style="color:#475569">—</span>'

        campaign_short = r.campaign.replace("SP | ", "").replace("SB | ", "").replace("SBV | ", "").replace("SD | ", "")
        if len(campaign_short) > 30:
            campaign_short = campaign_short[:28] + "…"

        protected_mark = ' 🛡' if r.is_protected else ''

        row = f"""<tr>
            <td>{badge}</td>
            <td>{ct_badge}</td>
            <td style="color:#94a3b8;font-size:12px;">{r.product_family}</td>
            <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="{r.campaign}">{campaign_short}</td>
            <td style="font-weight:500;color:#F1F5F9;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="{r.keyword}">{r.keyword}{protected_mark}</td>
            <td class="mono">${r.spend_30d:,.2f}</td>
            <td class="mono" style="color:#94a3b8">{r.orders_30d}</td>
            <td class="mono">{cpa_str}</td>
            <td class="mono">{bid_html}</td>
            <td>{action}</td>
            <td>{conf}</td>
        </tr>"""
        rows_html.append(row)

    table_html = header + "\n".join(rows_html) + "</tbody></table></div>"
    st.markdown(table_html, unsafe_allow_html=True)

    # Expandable details for first 30
    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)
    st.markdown('<div style="font-size:14px;font-weight:600;color:#94a3b8;margin-bottom:12px;">Recommendation Details</div>', unsafe_allow_html=True)

    for i, r in enumerate(filtered[:30]):
        sev_info = SEVERITY_MAP.get(r.severity.value, SEVERITY_MAP["info"])
        action_info = ACTION_DISPLAY.get(r.action.value, {"label": r.action.value})

        with st.expander(f"{sev_info['label']}  ·  {r.keyword}  ·  {action_info['label']}", expanded=False):
            c1, c2, c3 = st.columns(3)
            with c1:
                st.markdown("**1d Metrics**")
                st.markdown(f"Spend: ${r.spend_1d:.2f} · Orders: {r.orders_1d}")
            with c2:
                st.markdown("**7d Metrics**")
                cpa7_str = f"${r.cpa_7d:.2f}" if r.cpa_7d else "—"
                st.markdown(f"Spend: ${r.spend_7d:.2f} · Orders: {r.orders_7d} · CPA: {cpa7_str}")
            with c3:
                st.markdown("**30d Metrics**")
                cpa30_str = f"${r.cpa_30d:.2f}" if r.cpa_30d else "—"
                st.markdown(f"Spend: ${r.spend_30d:.2f} · Orders: {r.orders_30d} · CPA: {cpa30_str}")

            st.markdown(f"**Campaign:** {r.campaign}  |  **Type:** {r.campaign_type}  |  **Product:** {r.product_family}")
            st.markdown(f"**Time Layer:** {r.time_layer}  |  **Confidence:** {r.confidence_score}%  |  **Protected:** {'Yes 🛡' if r.is_protected else 'No'}")
            if r.top_of_search_pct is not None:
                st.markdown(f"**Top of Search:** {r.top_of_search_pct*100:.0f}%")
            st.markdown(f"**Reason:** {r.reason}")


def _render_budget_table(budget_recs):
    if not budget_recs:
        st.markdown(
            '<div class="surface-card" style="text-align:center;padding:48px;color:#475569;">'
            'No budget recommendations at this time.</div>',
            unsafe_allow_html=True
        )
        return

    header = """<div class="table-container"><table class="data-table">
    <thead><tr>
        <th>Action</th>
        <th>Type</th>
        <th>Product</th>
        <th>Campaign</th>
        <th>CPA (14d)</th>
        <th>Current Budget</th>
        <th>Suggested Budget</th>
        <th>Utilization</th>
        <th>Conf</th>
    </tr></thead><tbody>"""

    rows_html = []
    for r in budget_recs[:50]:
        action = action_tag_html(r.action.value)
        ct_badge = campaign_type_badge_html(r.campaign_type)
        conf = confidence_bar_html(r.confidence_score)

        cpa_str = f"${r.cpa_30d:.2f}" if r.cpa_30d else "—"
        budget_cur = f"${r.budget_current:.0f}" if r.budget_current else "—"
        budget_rec = f"${r.budget_recommended:.0f}" if r.budget_recommended else "—"
        util = f"{r.budget_utilization_pct:.0f}%" if r.budget_utilization_pct else "—"

        campaign_short = r.campaign
        if len(campaign_short) > 35:
            campaign_short = campaign_short[:33] + "…"

        row = f"""<tr>
            <td>{action}</td>
            <td>{ct_badge}</td>
            <td style="color:#94a3b8;font-size:12px;">{r.product_family}</td>
            <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="{r.campaign}">{campaign_short}</td>
            <td class="mono">{cpa_str}</td>
            <td class="mono">{budget_cur}</td>
            <td class="mono" style="color:#a78bfa;font-weight:500">{budget_rec}</td>
            <td class="mono">{util}</td>
            <td>{conf}</td>
        </tr>"""
        rows_html.append(row)

    table_html = header + "\n".join(rows_html) + "</tbody></table></div>"
    st.markdown(table_html, unsafe_allow_html=True)

    # Details
    for i, r in enumerate(budget_recs[:10]):
        with st.expander(f"{r.campaign} — {r.action.value.replace('_', ' ').title()}", expanded=False):
            st.markdown(f"**Product:** {r.product_family}  |  **Type:** {r.campaign_type}")
            st.markdown(f"**Reason:** {r.reason}")
