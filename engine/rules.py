import pandas as pd
import numpy as np
from datetime import timedelta
from typing import List, Dict
from .models import Recommendation, ActionType, Severity, ACTION_SEVERITY


BRAND_TERMS = ["dr brace", "drbrace"]
PROTECTED_CPA_MULTIPLIER = 1.5


class RuleEngine:
    def __init__(self, targets: Dict, defaults: Dict = None):
        self.targets = targets
        self.defaults = defaults or {
            "bid_decrease_step": 0.02,
            "bid_decrease_max": 0.05,
            "bid_increase_step": 0.02,
            "bid_increase_max": 0.05,
            "budget_decrease_amount": 30,
            "budget_decrease_percent": 15,
            "budget_increase_min": 30,
            "budget_increase_max": 50,
            "negative_min_clicks": 4,
            "negative_min_spend": 7.0,
        }

    def _get_target(self, product_family: str) -> Dict:
        for family, config in self.targets.items():
            if family.lower() == product_family.lower():
                return {**config, "product_family": family}
            if family.lower() in product_family.lower() or product_family.lower() in family.lower():
                return {**config, "product_family": family}
        return {"target_cpa": 10.0, "target_acos": 25.0, "product_family": product_family}

    def _is_protected(self, keyword: str) -> bool:
        kw_lower = keyword.lower()
        return any(bt in kw_lower for bt in BRAND_TERMS)

    def _extract_campaign_type(self, campaign_name: str) -> str:
        for ct in ["SBV", "SB", "SD", "SP"]:
            if campaign_name.startswith(ct + " "):
                return ct
            if f"| {ct} |" in campaign_name or campaign_name.startswith(ct + " |"):
                return ct
        parts = campaign_name.split("|")
        if parts:
            return parts[0].strip()
        return "SP"

    def run(self, df: pd.DataFrame) -> List[Recommendation]:
        today = df["date"].max()
        recommendations = []
        seen = set()

        # Ensure product_family column exists
        has_pf = "product_family" in df.columns

        grouped = df.groupby(["campaign_name", "ad_group", "keyword"])

        for (campaign, ad_group, keyword), group in grouped:
            if has_pf:
                pf = group["product_family"].iloc[0]
            else:
                pf = "Unknown"

            target = self._get_target(pf)
            target_cpa = target["target_cpa"]
            is_protected = self._is_protected(keyword)
            effective_target_cpa = target_cpa * PROTECTED_CPA_MULTIPLIER if is_protected else target_cpa

            campaign_type = self._extract_campaign_type(campaign)
            current_bid = group["bid"].iloc[-1] if "bid" in group.columns else group["cpc"].mean() * 1.2

            key = (campaign, keyword)

            # Aggregate periods
            d1 = group[group["date"] >= today - timedelta(days=1)]
            d7 = group[group["date"] >= today - timedelta(days=7)]
            d30 = group[group["date"] >= today - timedelta(days=30)]
            d_all = group

            s1, o1, c1 = d1["spend"].sum(), int(d1["orders"].sum()), int(d1["clicks"].sum())
            s7, o7, c7 = d7["spend"].sum(), int(d7["orders"].sum()), int(d7["clicks"].sum())
            s30, o30, c30 = d30["spend"].sum(), int(d30["orders"].sum()), int(d30["clicks"].sum())
            s_lt, o_lt, c_lt = d_all["spend"].sum(), int(d_all["orders"].sum()), int(d_all["clicks"].sum())

            cpa7 = round(s7 / o7, 2) if o7 > 0 else None
            cpa30 = round(s30 / o30, 2) if o30 > 0 else None
            cpa_lt = round(s_lt / o_lt, 2) if o_lt > 0 else None

            tos = group["top_of_search_pct"].mean() if "top_of_search_pct" in group.columns else None

            base = dict(
                keyword=keyword, campaign=campaign, campaign_type=campaign_type,
                product_family=pf, ad_group=ad_group, current_bid=round(current_bid, 2),
                spend_1d=round(s1, 2), orders_1d=o1, spend_7d=round(s7, 2), orders_7d=o7,
                spend_30d=round(s30, 2), orders_30d=o30, cpa_7d=cpa7, cpa_30d=cpa30,
                cpa_lifetime=cpa_lt, top_of_search_pct=round(tos, 2) if tos else None,
                is_protected=is_protected,
            )

            rec = None

            # ── Layer 1: Daily Scan (Emergency) ───────────────
            flagged = False
            if c1 >= 2 and o1 == 0:
                flagged = True
            if s1 > 0 and o1 > 0:
                d1_sales = d1["sales"].sum()
                if d1_sales > 0 and (s1 / d1_sales * 100) > target.get("target_acos", 25):
                    flagged = True

            if not flagged:
                # Check for bid increase opportunities or stable
                rec = self._check_opportunities(base, effective_target_cpa, c7, c30, tos, current_bid)
                if rec and key not in seen:
                    recommendations.append(rec)
                    seen.add(key)
                continue

            # ── Layer 2: 7 days ───────────────────────────────
            if c7 >= self.defaults["negative_min_clicks"] and s7 >= self.defaults["negative_min_spend"] and o7 == 0:
                rec = Recommendation(
                    **base, action=ActionType.NEGATIVE_CANDIDATE,
                    severity=Severity.CRITICAL,
                    recommended_bid=None, bid_change=None,
                    reason=f"7d: {c7} clicks, ${s7:.2f} spend, 0 orders. Negative candidate.",
                    confidence_score=80, time_layer="7d",
                )
            elif cpa7 and cpa7 > effective_target_cpa:
                conv_rate_7 = (o7 / c7 * 100) if c7 > 0 else 0
                if cpa7 > effective_target_cpa * 1.2 and conv_rate_7 <= 20:
                    step = min(self.defaults["bid_decrease_max"], round(current_bid * 0.04, 2))
                    step = max(self.defaults["bid_decrease_step"], step)
                elif cpa7 > effective_target_cpa * 1.3 and conv_rate_7 > 20:
                    step = self.defaults["bid_decrease_step"]
                else:
                    step = self.defaults["bid_decrease_step"]

                new_bid = round(max(0.10, current_bid - step), 2)
                rec = Recommendation(
                    **base, action=ActionType.BID_DOWN,
                    severity=Severity.WARNING,
                    recommended_bid=new_bid, bid_change=round(-step, 2),
                    reason=f"7d CPA ${cpa7:.2f} > target ${effective_target_cpa:.2f}. {o7} orders, conv {conv_rate_7:.0f}%. Lower bid by ${step:.2f}.",
                    confidence_score=70, time_layer="7d",
                )

            # ── Layer 3: 30 days ──────────────────────────────
            if rec is None and c30 > 0:
                if c30 >= self.defaults["negative_min_clicks"] * 2 and s30 >= self.defaults["negative_min_spend"] * 3 and o30 == 0:
                    rec = Recommendation(
                        **base, action=ActionType.NEGATIVE_CANDIDATE,
                        severity=Severity.CRITICAL,
                        recommended_bid=None, bid_change=None,
                        reason=f"30d: {c30} clicks, ${s30:.2f} spend, 0 orders. Strong negative signal.",
                        confidence_score=90, time_layer="30d",
                    )
                elif cpa30 and cpa30 > effective_target_cpa:
                    step = min(self.defaults["bid_decrease_max"], round(current_bid * 0.04, 2))
                    step = max(self.defaults["bid_decrease_step"], step)
                    new_bid = round(max(0.10, current_bid - step), 2)
                    rec = Recommendation(
                        **base, action=ActionType.BID_DOWN,
                        severity=Severity.WARNING,
                        recommended_bid=new_bid, bid_change=round(-step, 2),
                        reason=f"30d CPA ${cpa30:.2f} > target ${effective_target_cpa:.2f}. {o30} orders in 30d. Lower bid by ${step:.2f}.",
                        confidence_score=82, time_layer="30d",
                    )

            # ── Layer 4: Lifetime ─────────────────────────────
            if rec is not None and rec.action in (ActionType.NEGATIVE_CANDIDATE, ActionType.BID_DOWN):
                if cpa_lt and cpa_lt <= effective_target_cpa and o_lt >= 3:
                    # Lifetime is good — override to manual review
                    rec = Recommendation(
                        **base, action=ActionType.MANUAL_REVIEW,
                        severity=Severity.WARNING,
                        recommended_bid=round(current_bid, 2), bid_change=None,
                        reason=f"Recent data bad but lifetime CPA ${cpa_lt:.2f} is good ({o_lt} orders). Review before acting.",
                        confidence_score=60, time_layer="lifetime",
                    )

            if rec is None:
                # Flagged but no strong signal — info
                rec = self._check_opportunities(base, effective_target_cpa, c7, c30, tos, current_bid)

            if rec and key not in seen:
                recommendations.append(rec)
                seen.add(key)

        # ── Campaign-level budget recommendations ─────────────
        campaign_recs = self._campaign_budget_recs(df, today)
        recommendations.extend(campaign_recs)

        # Sort: critical first
        sev_order = {Severity.CRITICAL: 0, Severity.WARNING: 1, Severity.OPPORTUNITY: 2, Severity.INFO: 3, Severity.STABLE: 4}
        recommendations.sort(key=lambda r: (sev_order.get(r.severity, 9), -r.confidence_score))

        return recommendations

    def _check_opportunities(self, base, effective_target_cpa, c7, c30, tos, current_bid):
        """Check for bid increase opportunities or mark stable."""
        cpa30 = base["cpa_30d"]
        cpa7 = base["cpa_7d"]

        # Bid up: good CPA + low top of search + sufficient data
        if cpa30 and cpa30 < effective_target_cpa * 0.8 and c30 > 10 and tos is not None and tos < 0.10:
            step = self.defaults["bid_increase_step"]
            new_bid = round(current_bid + step, 2)
            return Recommendation(
                **base, action=ActionType.BID_UP,
                severity=Severity.OPPORTUNITY,
                recommended_bid=new_bid, bid_change=round(step, 2),
                reason=f"Good CPA ${cpa30:.2f} (target ${effective_target_cpa:.2f}), top of search only {tos*100:.0f}%. Increase bid by ${step:.2f}.",
                confidence_score=72, time_layer="30d",
            )

        # Bid up new: low data, campaign doing well
        if c7 < 5 and base["spend_7d"] < 5:
            step = self.defaults["bid_increase_step"]
            new_bid = round(current_bid + step, 2)
            return Recommendation(
                **base, action=ActionType.BID_UP_NEW,
                severity=Severity.OPPORTUNITY,
                recommended_bid=new_bid, bid_change=round(step, 2),
                reason=f"New/low data keyword ({c7} clicks in 7d). Increase bid by ${step:.2f} for more exposure.",
                confidence_score=50, time_layer="7d",
            )

        # Stable
        if cpa30 and cpa30 <= effective_target_cpa and base["orders_30d"] >= 3:
            return Recommendation(
                **base, action=ActionType.STABLE,
                severity=Severity.STABLE,
                recommended_bid=round(current_bid, 2), bid_change=0.0,
                reason=f"Stable. 30d CPA ${cpa30:.2f} within target. {base['orders_30d']} orders.",
                confidence_score=88, time_layer="30d",
            )

        return None

    def _campaign_budget_recs(self, df: pd.DataFrame, today) -> List[Recommendation]:
        """Generate campaign-level budget increase/decrease recommendations."""
        recs = []
        d14 = df[df["date"] >= today - timedelta(days=14)]
        if len(d14) == 0:
            return recs

        has_pf = "product_family" in df.columns

        camp_stats = d14.groupby("campaign_name").agg({
            "spend": "sum", "orders": "sum", "sales": "sum",
        }).reset_index()

        # Get daily budget from campaigns.csv data
        budget_info = df.groupby("campaign_name").agg({
            "spend": lambda x: x.groupby(df.loc[x.index, "date"]).sum().mean() if len(x) > 0 else 0,
        }).reset_index()
        budget_info.columns = ["campaign_name", "avg_daily_spend"]

        # Get campaign metadata
        camp_meta = df.drop_duplicates("campaign_name")[["campaign_name"]].copy()
        if has_pf:
            camp_meta_pf = df.drop_duplicates("campaign_name")[["campaign_name", "product_family"]]
        else:
            camp_meta_pf = camp_meta.copy()
            camp_meta_pf["product_family"] = "Unknown"

        for _, row in camp_stats.iterrows():
            cname = row["campaign_name"]
            total_spend = row["spend"]
            total_orders = int(row["orders"])

            if total_orders == 0 or total_spend == 0:
                continue

            cpa_14d = total_spend / total_orders

            pf_row = camp_meta_pf[camp_meta_pf["campaign_name"] == cname]
            pf = pf_row["product_family"].iloc[0] if len(pf_row) > 0 else "Unknown"
            target = self._get_target(pf)
            target_cpa = target["target_cpa"]
            campaign_type = self._extract_campaign_type(cname)

            # Estimate daily budget and utilization
            binfo = budget_info[budget_info["campaign_name"] == cname]
            avg_daily = binfo["avg_daily_spend"].iloc[0] if len(binfo) > 0 else 0

            # Rough budget estimation (from campaign naming or default)
            est_budget = max(30, avg_daily * 1.1)  # assume ~90% util baseline
            util_pct = round((avg_daily / est_budget) * 100, 1) if est_budget > 0 else 0

            base = dict(
                keyword="[Campaign Level]", campaign=cname, campaign_type=campaign_type,
                product_family=pf, ad_group="—", current_bid=0.0,
                spend_1d=0, orders_1d=0, spend_7d=0, orders_7d=0,
                spend_30d=round(total_spend, 2), orders_30d=total_orders,
                cpa_7d=None, cpa_30d=round(cpa_14d, 2), cpa_lifetime=None,
                top_of_search_pct=None, is_protected=False,
                budget_current=round(est_budget, 2),
                budget_utilization_pct=util_pct,
            )

            if cpa_14d < target_cpa and util_pct > 90:
                increase = np.random.randint(self.defaults["budget_increase_min"], self.defaults["budget_increase_max"] + 1)
                new_budget = round(est_budget + increase, 2)
                recs.append(Recommendation(
                    **base, action=ActionType.BUDGET_INCREASE,
                    severity=Severity.OPPORTUNITY,
                    recommended_bid=None, bid_change=None,
                    budget_recommended=new_budget,
                    reason=f"Good CPA ${cpa_14d:.2f} (target ${target_cpa:.2f}), {util_pct:.0f}% budget utilized. Increase by ${increase}.",
                    confidence_score=75, time_layer="30d",
                ))
            elif cpa_14d > target_cpa * 1.2 and util_pct > 50:
                decrease = min(self.defaults["budget_decrease_amount"], round(est_budget * self.defaults["budget_decrease_percent"] / 100, 2))
                new_budget = round(max(10, est_budget - decrease), 2)
                recs.append(Recommendation(
                    **base, action=ActionType.BUDGET_DECREASE,
                    severity=Severity.WARNING,
                    recommended_bid=None, bid_change=None,
                    budget_recommended=new_budget,
                    reason=f"Poor CPA ${cpa_14d:.2f} (target ${target_cpa:.2f}), {util_pct:.0f}% utilized. Decrease by ${decrease:.0f}.",
                    confidence_score=70, time_layer="30d",
                ))

        return recs
