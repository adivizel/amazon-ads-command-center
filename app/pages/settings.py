import streamlit as st
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent))

from utils import load_targets, load_defaults, save_targets, priority_badge_html, COLORS


def render():
    st.markdown('<div class="page-title">Settings</div>', unsafe_allow_html=True)
    st.markdown('<div class="page-subtitle">Configure targets and rule parameters</div>', unsafe_allow_html=True)

    targets = load_targets()
    defaults = load_defaults()

    # ── Product Family Targets ─────────────────────────────────
    st.markdown('''<div class="info-card">
        <strong>Target CPA</strong> is the maximum cost-per-acquisition for each product family.
        <strong>Target ACoS</strong> is the advertising cost of sales percentage target.
        The rule engine uses these thresholds to generate bid recommendations.
    </div>''', unsafe_allow_html=True)

    st.markdown('<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin-bottom:16px;">Product Family Targets</div>', unsafe_allow_html=True)

    updated_targets = {}

    header_cols = st.columns([2, 1.2, 1.2, 1.2, 1])
    with header_cols[0]:
        st.markdown('<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;padding:8px 0;">Product Family</div>', unsafe_allow_html=True)
    with header_cols[1]:
        st.markdown('<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;padding:8px 0;">Target CPA ($)</div>', unsafe_allow_html=True)
    with header_cols[2]:
        st.markdown('<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;padding:8px 0;">Target ACoS (%)</div>', unsafe_allow_html=True)
    with header_cols[3]:
        st.markdown('<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;padding:8px 0;">Monthly Budget</div>', unsafe_allow_html=True)
    with header_cols[4]:
        st.markdown('<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;padding:8px 0;">Priority</div>', unsafe_allow_html=True)

    for family, config in targets.items():
        row_cols = st.columns([2, 1.2, 1.2, 1.2, 1])
        with row_cols[0]:
            st.markdown(f'<div style="padding:12px 0;font-weight:500;color:#F1F5F9;font-size:14px;">{family}</div>', unsafe_allow_html=True)
        with row_cols[1]:
            new_cpa = st.number_input("CPA", value=float(config["target_cpa"]), min_value=1.0, max_value=100.0, step=0.5,
                key=f"cpa_{family}", label_visibility="collapsed")
        with row_cols[2]:
            new_acos = st.number_input("ACoS", value=float(config["target_acos"]), min_value=1.0, max_value=100.0, step=0.5,
                key=f"acos_{family}", label_visibility="collapsed")
        with row_cols[3]:
            new_budget = st.number_input("Budget", value=int(config.get("monthly_budget", 2000)), min_value=100, max_value=50000, step=100,
                key=f"budget_{family}", label_visibility="collapsed")
        with row_cols[4]:
            priority = config.get("priority", "medium")
            st.markdown(f'<div style="padding:12px 0;">{priority_badge_html(priority)}</div>', unsafe_allow_html=True)

        updated_targets[family] = {
            "target_cpa": new_cpa, "target_acos": new_acos,
            "monthly_budget": new_budget, "priority": config.get("priority", "medium"),
        }

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    # ── Rule Parameters ────────────────────────────────────────
    st.markdown('<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin-bottom:16px;">Rule Engine Parameters</div>', unsafe_allow_html=True)

    updated_defaults = dict(defaults)

    rc1, rc2, rc3 = st.columns(3)
    with rc1:
        st.markdown("**Bid Adjustments**")
        updated_defaults["bid_decrease_step"] = st.number_input("Bid Decrease Step ($)", value=float(defaults.get("bid_decrease_step", 0.02)),
            min_value=0.01, max_value=0.10, step=0.01, format="%.2f")
        updated_defaults["bid_decrease_max"] = st.number_input("Bid Decrease Max ($)", value=float(defaults.get("bid_decrease_max", 0.05)),
            min_value=0.01, max_value=0.20, step=0.01, format="%.2f")
        updated_defaults["bid_increase_step"] = st.number_input("Bid Increase Step ($)", value=float(defaults.get("bid_increase_step", 0.02)),
            min_value=0.01, max_value=0.10, step=0.01, format="%.2f")
        updated_defaults["bid_increase_max"] = st.number_input("Bid Increase Max ($)", value=float(defaults.get("bid_increase_max", 0.05)),
            min_value=0.01, max_value=0.20, step=0.01, format="%.2f")

    with rc2:
        st.markdown("**Negative Keyword Thresholds**")
        updated_defaults["negative_min_clicks"] = int(st.number_input("Min Clicks for Negative", value=int(defaults.get("negative_min_clicks", 4)),
            min_value=1, max_value=20, step=1))
        updated_defaults["negative_min_spend"] = st.number_input("Min Spend for Negative ($)", value=float(defaults.get("negative_min_spend", 7.0)),
            min_value=1.0, max_value=50.0, step=1.0, format="%.1f")

    with rc3:
        st.markdown("**Budget Adjustments**")
        updated_defaults["budget_increase_min"] = int(st.number_input("Budget Increase Min ($)", value=int(defaults.get("budget_increase_min", 30)),
            min_value=5, max_value=100, step=5))
        updated_defaults["budget_increase_max"] = int(st.number_input("Budget Increase Max ($)", value=int(defaults.get("budget_increase_max", 50)),
            min_value=10, max_value=200, step=5))
        updated_defaults["budget_decrease_amount"] = int(st.number_input("Budget Decrease Amount ($)", value=int(defaults.get("budget_decrease_amount", 30)),
            min_value=5, max_value=100, step=5))
        updated_defaults["budget_decrease_percent"] = int(st.number_input("Budget Decrease Percent (%)", value=int(defaults.get("budget_decrease_percent", 15)),
            min_value=5, max_value=50, step=5))

    st.markdown("<div style='height:16px'></div>", unsafe_allow_html=True)

    if st.button("Save All Changes", type="primary", key="save_all"):
        save_targets(updated_targets, updated_defaults)
        st.toast("Settings saved successfully!", icon="✅")

    st.markdown("<div style='height:32px'></div>", unsafe_allow_html=True)

    # ── Rule Engine Info ───────────────────────────────────────
    st.markdown('<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin-bottom:16px;">Rule Engine Overview</div>', unsafe_allow_html=True)

    st.markdown(f'''<div class="surface-card">
        <div style="font-size:14px;color:#94a3b8;line-height:1.8;">
            The rule engine evaluates keywords using Adi's <strong style="color:#F1F5F9">waterfall decision protocol</strong>:<br><br>
            <strong style="color:#EF4444">Layer 1 — Emergency (1d):</strong> Flag keywords with 2+ clicks and 0 orders yesterday, or above target ACoS.<br>
            <strong style="color:#FBBF24">Layer 2 — Short Term (7d):</strong> Negative candidates (4+ clicks, $7+ spend, 0 orders), bid adjustments for high CPA.<br>
            <strong style="color:#3B82F6">Layer 3 — Medium Term (30d):</strong> Confirms patterns with more data. Higher confidence scores.<br>
            <strong style="color:#6C5CE7">Layer 4 — Lifetime:</strong> Safety net — if lifetime is good but recent is bad, recommends manual review instead of killing.<br><br>
            <strong style="color:#00D26A">Protected keywords</strong> (brand terms: "dr brace", "drbrace") get 1.5x CPA tolerance.<br>
            <strong style="color:#00D26A">Bid increases</strong> for keywords with good CPA + low top-of-search impression share.<br>
            <strong style="color:#00D26A">Budget recommendations</strong> for campaigns based on 14-day CPA vs target + utilization.
        </div>
    </div>''', unsafe_allow_html=True)

    st.markdown("<div style='height:32px'></div>", unsafe_allow_html=True)

    # ── About ──────────────────────────────────────────────────
    st.markdown('<div style="font-size:18px;font-weight:600;color:#F1F5F9;margin-bottom:16px;">About</div>', unsafe_allow_html=True)

    st.markdown('''<div class="surface-card" style="color:#475569;font-size:13px;line-height:1.8;">
        <strong style="color:#94a3b8">Command Center</strong> · Dr. Brace Amazon Ads<br>
        <strong style="color:#94a3b8">Version:</strong> 2.0.0 · Phase 1 (Observer Mode)<br>
        <strong style="color:#94a3b8">Data Source:</strong> Demo dataset · 5 product families · ~500 campaigns · 60 days<br>
        <strong style="color:#94a3b8">Products:</strong> OKB (Knee Brace), 2 Pack, Elbow Brace, Wrist Brace, Eye Mask<br>
        <strong style="color:#94a3b8">Engine:</strong> Multi-layer waterfall engine matching Adi's exact workflow<br><br>
        <span style="color:#3d4250;">Phase 1 is observation-only. No automated actions are executed.</span>
    </div>''', unsafe_allow_html=True)
