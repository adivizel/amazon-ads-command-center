import streamlit as st
import plotly.graph_objects as go
import plotly.express as px
import pandas as pd
import numpy as np
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent))

from utils import (
    load_data, load_targets, kpi_card_html, format_currency_short,
    get_plotly_layout, CHART_PALETTE, COLORS, CAMPAIGN_TYPE_COLORS,
)


def render():
    st.markdown('<div class="page-title">Analytics</div>', unsafe_allow_html=True)
    st.markdown('<div class="page-subtitle">Account performance overview · Last 30 days</div>', unsafe_allow_html=True)

    data = load_data()
    targets = load_targets()
    df = data["search_terms"]

    max_date = df["date"].max()
    min_30 = max_date - pd.Timedelta(days=30)
    min_60 = max_date - pd.Timedelta(days=60)

    df_30 = df[df["date"] >= min_30]
    df_prev = df[(df["date"] >= min_60) & (df["date"] < min_30)]

    total_spend = df_30["spend"].sum()
    total_sales = df_30["sales"].sum()
    total_orders = int(df_30["orders"].sum())
    avg_acos = (total_spend / total_sales * 100) if total_sales > 0 else 0
    avg_cpa = (total_spend / total_orders) if total_orders > 0 else 0

    prev_spend = df_prev["spend"].sum()
    prev_sales = df_prev["sales"].sum()
    prev_orders = int(df_prev["orders"].sum())
    prev_acos = (prev_spend / prev_sales * 100) if prev_sales > 0 else 0
    prev_cpa = (prev_spend / prev_orders) if prev_orders > 0 else 0

    def trend_html(current, previous, invert=False):
        if previous == 0:
            return ""
        change = ((current - previous) / previous) * 100
        is_up = change > 0
        is_good = (is_up and not invert) or (not is_up and invert)
        arrow = "↑" if is_up else "↓"
        cls = "trend-up" if is_good else "trend-down"
        return f'<div class="metric-trend {cls}">{arrow} {abs(change):.1f}%</div>'

    # KPI strip
    cols = st.columns(5)
    metrics = [
        (f"${total_spend:,.0f}", "Total Spend", trend_html(total_spend, prev_spend, invert=True)),
        (f"${total_sales:,.0f}", "Total Sales", trend_html(total_sales, prev_sales)),
        (str(total_orders), "Total Orders", trend_html(total_orders, prev_orders)),
        (f"{avg_acos:.1f}%", "Avg ACoS", trend_html(avg_acos, prev_acos, invert=True)),
        (f"${avg_cpa:.2f}", "Avg CPA", trend_html(avg_cpa, prev_cpa, invert=True)),
    ]
    for i, (val, label, trend) in enumerate(metrics):
        with cols[i]:
            st.markdown(f'''<div class="metric-mini">
                <div class="metric-value">{val}</div>
                <div class="metric-label">{label}</div>
                {trend}
            </div>''', unsafe_allow_html=True)

    st.markdown("<div style='height:24px'></div>", unsafe_allow_html=True)

    # ── Revenue vs Spend Trend ────────────────────────────────
    st.markdown('<div class="chart-card"><div class="chart-title">Revenue vs Spend · 30 Day Trend</div>', unsafe_allow_html=True)
    daily = df_30.groupby("date").agg({"spend": "sum", "sales": "sum"}).reset_index().sort_values("date")
    fig1 = go.Figure()
    fig1.add_trace(go.Scatter(x=daily["date"], y=daily["sales"], name="Revenue", fill="tozeroy",
        fillcolor="rgba(0,210,106,0.08)", line=dict(color="#00D26A", width=2),
        hovertemplate="Revenue: $%{y:,.0f}<extra></extra>"))
    fig1.add_trace(go.Scatter(x=daily["date"], y=daily["spend"], name="Spend", fill="tozeroy",
        fillcolor="rgba(108,92,231,0.08)", line=dict(color="#6C5CE7", width=2),
        hovertemplate="Spend: $%{y:,.0f}<extra></extra>"))
    fig1.update_layout(**get_plotly_layout(height=300,
        xaxis=dict(gridcolor='rgba(255,255,255,0.04)', tickformat="%b %d"),
        yaxis=dict(gridcolor='rgba(255,255,255,0.04)', tickprefix="$"),
        legend=dict(x=1, y=1, xanchor="right")))
    st.plotly_chart(fig1, use_container_width=True, config={"displayModeBar": False})
    st.markdown('</div>', unsafe_allow_html=True)

    # ── Row 2: By Product Family + By Campaign Type ───────────
    col_l, col_r = st.columns(2)

    with col_l:
        st.markdown('<div class="chart-card"><div class="chart-title">Spend by Product Family</div>', unsafe_allow_html=True)
        pf_spend = df_30.groupby("product_family").agg({"spend": "sum", "orders": "sum", "sales": "sum"}).reset_index()
        pf_spend = pf_spend.sort_values("spend", ascending=False)
        fig_pf = go.Figure()
        fig_pf.add_trace(go.Pie(labels=pf_spend["product_family"], values=pf_spend["spend"], hole=0.65,
            marker=dict(colors=CHART_PALETTE[:len(pf_spend)]),
            textinfo="label+percent", textfont=dict(size=11, color="#94a3b8"),
            hovertemplate="%{label}: $%{value:,.0f}<extra></extra>"))
        fig_pf.update_layout(**get_plotly_layout(height=280, showlegend=False,
            annotations=[dict(text=f"${pf_spend['spend'].sum():,.0f}", x=0.5, y=0.5,
                font_size=16, font_color="#F1F5F9", showarrow=False)]))
        st.plotly_chart(fig_pf, use_container_width=True, config={"displayModeBar": False})
        st.markdown('</div>', unsafe_allow_html=True)

    with col_r:
        st.markdown('<div class="chart-card"><div class="chart-title">Spend by Campaign Type</div>', unsafe_allow_html=True)
        # Extract campaign type from name
        df_30_ct = df_30.copy()
        df_30_ct["camp_type"] = df_30_ct["campaign_name"].apply(lambda x: x.split("|")[0].strip() if "|" in x else "SP")
        ct_spend = df_30_ct.groupby("camp_type")["spend"].sum().reset_index().sort_values("spend", ascending=False)
        ct_colors = [CAMPAIGN_TYPE_COLORS.get(ct, "#64748B") for ct in ct_spend["camp_type"]]
        fig_ct = go.Figure()
        fig_ct.add_trace(go.Bar(x=ct_spend["camp_type"], y=ct_spend["spend"],
            marker=dict(color=ct_colors, cornerradius=6),
            text=[f"${s:,.0f}" for s in ct_spend["spend"]],
            textposition="outside", textfont=dict(size=11, color="#64748B"),
            hovertemplate="%{x}: $%{y:,.0f}<extra></extra>"))
        fig_ct.update_layout(**get_plotly_layout(height=280, showlegend=False,
            yaxis=dict(gridcolor='rgba(255,255,255,0.04)', tickprefix="$")))
        st.plotly_chart(fig_ct, use_container_width=True, config={"displayModeBar": False})
        st.markdown('</div>', unsafe_allow_html=True)

    # ── Row 3: ACoS by Product Family ─────────────────────────
    st.markdown('<div class="chart-card"><div class="chart-title">ACoS Trend by Product Family · Daily</div>', unsafe_allow_html=True)
    daily_pf = df_30.groupby(["date", "product_family"]).agg({"spend": "sum", "sales": "sum"}).reset_index()
    daily_pf["acos"] = daily_pf.apply(lambda x: (x["spend"] / x["sales"] * 100) if x["sales"] > 0 else 0, axis=1)
    fig_acos = go.Figure()
    for i, pf in enumerate(sorted(daily_pf["product_family"].unique())):
        pf_data = daily_pf[daily_pf["product_family"] == pf].sort_values("date")
        fig_acos.add_trace(go.Scatter(x=pf_data["date"], y=pf_data["acos"], name=pf,
            line=dict(color=CHART_PALETTE[i % len(CHART_PALETTE)], width=2),
            hovertemplate=f"{pf}: %{{y:.1f}}%<extra></extra>"))
    avg_target = sum(t.get("target_acos", 25) for t in targets.values()) / len(targets) if targets else 25
    fig_acos.add_hline(y=avg_target, line_dash="dash", line_color="#EF4444", line_width=1,
        annotation_text="Target", annotation_position="right", annotation_font_color="#EF4444", annotation_font_size=11)
    fig_acos.update_layout(**get_plotly_layout(height=300,
        xaxis=dict(gridcolor='rgba(255,255,255,0.04)', tickformat="%b %d"),
        yaxis=dict(gridcolor='rgba(255,255,255,0.04)', ticksuffix="%")))
    st.plotly_chart(fig_acos, use_container_width=True, config={"displayModeBar": False})
    st.markdown('</div>', unsafe_allow_html=True)

    # ── Row 4: Campaign Health Matrix ─────────────────────────
    st.markdown('<div class="chart-card"><div class="chart-title">Campaign Health Matrix — CPA vs Budget Utilization</div>', unsafe_allow_html=True)
    st.markdown('<div style="color:#475569;font-size:12px;margin-bottom:8px;">Quadrants: Scale Up (good CPA, high util) · Optimize (bad CPA, high util) · Monitor (bad CPA, low util) · Opportunity (good CPA, low util)</div>', unsafe_allow_html=True)

    camp_14d = df[df["date"] >= max_date - pd.Timedelta(days=14)]
    camp_stats = camp_14d.groupby(["campaign_name", "product_family"]).agg({
        "spend": "sum", "orders": "sum", "sales": "sum"
    }).reset_index()
    camp_stats = camp_stats[camp_stats["orders"] > 0]
    camp_stats["cpa"] = camp_stats["spend"] / camp_stats["orders"]

    # Estimate utilization
    daily_spend = camp_14d.groupby(["campaign_name", "date"])["spend"].sum().reset_index()
    avg_daily = daily_spend.groupby("campaign_name")["spend"].mean().reset_index()
    avg_daily.columns = ["campaign_name", "avg_daily_spend"]
    camp_stats = camp_stats.merge(avg_daily, on="campaign_name", how="left")

    campaigns_df = data["campaigns"]
    camp_budgets = campaigns_df[["campaign_name", "daily_budget"]].drop_duplicates("campaign_name")
    camp_stats = camp_stats.merge(camp_budgets, on="campaign_name", how="left")
    camp_stats["utilization"] = (camp_stats["avg_daily_spend"] / camp_stats["daily_budget"] * 100).clip(0, 120)

    if len(camp_stats) > 0:
        pf_color_map = {pf: CHART_PALETTE[i % len(CHART_PALETTE)] for i, pf in enumerate(sorted(camp_stats["product_family"].unique()))}

        fig_matrix = go.Figure()
        for pf in sorted(camp_stats["product_family"].unique()):
            subset = camp_stats[camp_stats["product_family"] == pf]
            fig_matrix.add_trace(go.Scatter(
                x=subset["utilization"], y=subset["cpa"],
                mode="markers", name=pf,
                marker=dict(size=8, color=pf_color_map[pf], opacity=0.7),
                text=subset["campaign_name"],
                hovertemplate="<b>%{text}</b><br>CPA: $%{y:.2f}<br>Util: %{x:.0f}%<extra></extra>",
            ))

        # Add quadrant lines
        avg_target_cpa = sum(t.get("target_cpa", 10) for t in targets.values()) / len(targets)
        fig_matrix.add_hline(y=avg_target_cpa, line_dash="dash", line_color="rgba(255,255,255,0.2)", line_width=1)
        fig_matrix.add_vline(x=80, line_dash="dash", line_color="rgba(255,255,255,0.2)", line_width=1)

        # Quadrant labels
        fig_matrix.add_annotation(x=95, y=avg_target_cpa * 0.5, text="Scale Up ✓", showarrow=False,
            font=dict(color="#00D26A", size=11))
        fig_matrix.add_annotation(x=95, y=avg_target_cpa * 1.8, text="Optimize ⚠", showarrow=False,
            font=dict(color="#EF4444", size=11))
        fig_matrix.add_annotation(x=40, y=avg_target_cpa * 1.8, text="Monitor 👁", showarrow=False,
            font=dict(color="#FBBF24", size=11))
        fig_matrix.add_annotation(x=40, y=avg_target_cpa * 0.5, text="Opportunity 💡", showarrow=False,
            font=dict(color="#3B82F6", size=11))

        fig_matrix.update_layout(**get_plotly_layout(height=400,
            xaxis=dict(title="Budget Utilization %", gridcolor='rgba(255,255,255,0.04)', range=[0, 130]),
            yaxis=dict(title="CPA ($)", gridcolor='rgba(255,255,255,0.04)', tickprefix="$")))
        st.plotly_chart(fig_matrix, use_container_width=True, config={"displayModeBar": False})
    else:
        st.markdown('<div style="color:#475569;text-align:center;padding:40px;">Not enough data for health matrix.</div>', unsafe_allow_html=True)

    st.markdown('</div>', unsafe_allow_html=True)

    # ── Row 5: Top Keywords by Spend ──────────────────────────
    st.markdown('<div class="chart-card"><div class="chart-title">Top Keywords by Spend (30d)</div>', unsafe_allow_html=True)
    kw_data = df_30.groupby("keyword").agg({"spend": "sum", "sales": "sum", "orders": "sum"}).reset_index()
    kw_data["acos"] = kw_data.apply(lambda x: (x["spend"] / x["sales"] * 100) if x["sales"] > 0 else 999, axis=1)
    kw_data = kw_data.nlargest(15, "spend").sort_values("spend", ascending=True)

    bar_colors = ["#00D26A" if acos <= avg_target else "#EF4444" for acos in kw_data["acos"]]
    fig4 = go.Figure()
    fig4.add_trace(go.Bar(y=kw_data["keyword"], x=kw_data["spend"], orientation="h",
        marker=dict(color=bar_colors, cornerradius=4),
        text=[f"${s:,.0f}" for s in kw_data["spend"]],
        textposition="outside", textfont=dict(size=11, color="#64748B"),
        hovertemplate="%{y}: $%{x:,.0f}<extra></extra>"))
    fig4.update_layout(**get_plotly_layout(height=max(400, len(kw_data) * 28), showlegend=False,
        xaxis=dict(gridcolor='rgba(255,255,255,0.04)', tickprefix="$"),
        margin=dict(l=200, r=60, t=20, b=30)))
    st.plotly_chart(fig4, use_container_width=True, config={"displayModeBar": False})
    st.markdown('</div>', unsafe_allow_html=True)
