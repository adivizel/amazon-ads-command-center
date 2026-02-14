#!/usr/bin/env python3
"""Generate realistic demo data for Dr. Brace Amazon Ads Command Center.
~500 campaigns, 5 product families, 60 days of daily search term data.
Reproducible with seed=42.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

np.random.seed(42)

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "demo")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ── Product Families ──────────────────────────────────────────
product_families = pd.DataFrame([
    {"product_family": "OKB", "target_cpa": 10.0, "target_acos": 25.0, "monthly_budget": 5000, "priority": "high"},
    {"product_family": "2 Pack", "target_cpa": 10.0, "target_acos": 25.0, "monthly_budget": 4000, "priority": "high"},
    {"product_family": "Elbow Brace", "target_cpa": 10.0, "target_acos": 25.0, "monthly_budget": 3000, "priority": "medium"},
    {"product_family": "Wrist Brace", "target_cpa": 7.0, "target_acos": 20.0, "monthly_budget": 2500, "priority": "medium"},
    {"product_family": "Eye Mask", "target_cpa": 10.0, "target_acos": 25.0, "monthly_budget": 2500, "priority": "medium"},
])
product_families.to_csv(os.path.join(OUTPUT_DIR, "product_families.csv"), index=False)

# ── Keywords per product family ───────────────────────────────
KEYWORDS = {
    "OKB": [
        ("knee brace", 40, "profitable"), ("knee brace for men", 40, "profitable"),
        ("knee brace for women", 40, "profitable"), ("knee support", 40, "stable"),
        ("knee compression sleeve", 38, "stable"), ("knee brace for running", 40, "profitable"),
        ("knee brace for arthritis", 42, "profitable"), ("meniscus tear knee brace", 42, "stable"),
        ("knee brace for pain", 40, "stable"), ("knee sleeve", 38, "stable"),
        ("knee brace for hiking", 40, "trending_bad"), ("knee immobilizer", 45, "bleeding"),
        ("hinged knee brace", 45, "profitable"), ("knee brace for basketball", 40, "new"),
        ("knee brace for weightlifting", 40, "new"), ("copper knee brace", 38, "bleeding"),
        ("knee brace xl", 40, "borderline"), ("dr brace knee", 40, "protected"),
        ("drbrace knee brace", 40, "protected"), ("knee brace for swelling", 40, "trending_bad"),
        ("adjustable knee brace", 42, "profitable"), ("knee brace for meniscus", 42, "stable"),
        ("best knee brace", 40, "bleeding"), ("knee stabilizer", 40, "borderline"),
        ("knee brace with straps", 40, "stable"), ("knee brace for seniors", 40, "profitable"),
        ("knee brace for gym", 40, "new"), ("open patella knee brace", 42, "stable"),
        ("knee brace for torn acl", 45, "borderline"), ("knee brace amazon", 40, "trending_bad"),
        ("knee brace for walking", 40, "stable"), ("knee brace for work", 40, "profitable"),
        ("knee brace compression", 38, "stable"), ("knee brace for knee pain", 40, "profitable"),
        ("knee support brace for men", 40, "stable"), ("knee brace for cycling", 40, "new"),
        ("knee brace for tennis", 40, "borderline"), ("knee brace for skiing", 42, "trending_bad"),
        ("knee brace medical grade", 45, "profitable"), ("knee brace large", 40, "stable"),
    ],
    "2 Pack": [
        ("back brace", 45, "profitable"), ("back brace for lower back pain", 45, "profitable"),
        ("posture corrector", 42, "profitable"), ("posture corrector for women", 42, "stable"),
        ("posture corrector for men", 42, "stable"), ("lumbar support", 45, "stable"),
        ("back support belt", 45, "trending_bad"), ("back brace for work", 45, "bleeding"),
        ("lower back brace", 45, "profitable"), ("back brace posture", 42, "stable"),
        ("back brace for sciatica", 45, "borderline"), ("dr brace back", 45, "protected"),
        ("back straightener", 42, "bleeding"), ("back brace for herniated disc", 45, "profitable"),
        ("back support brace", 45, "stable"), ("spine corrector", 42, "new"),
        ("upper back brace", 42, "new"), ("back brace 2 pack", 45, "profitable"),
        ("lumbar belt", 45, "trending_bad"), ("back brace for scoliosis", 45, "borderline"),
        ("back brace for posture", 42, "stable"), ("lower back support", 45, "profitable"),
        ("posture brace", 42, "stable"), ("back brace for men", 45, "profitable"),
        ("back brace for women", 45, "profitable"), ("back brace for lifting", 45, "new"),
        ("back brace for sitting", 45, "stable"), ("back pain relief brace", 45, "borderline"),
        ("back brace for office", 45, "trending_bad"), ("drbrace posture", 42, "protected"),
    ],
    "Elbow Brace": [
        ("elbow brace", 35, "profitable"), ("tennis elbow brace", 35, "profitable"),
        ("elbow compression sleeve", 33, "stable"), ("elbow support", 35, "stable"),
        ("golfers elbow brace", 35, "profitable"), ("elbow brace for tendonitis", 35, "stable"),
        ("elbow strap", 33, "trending_bad"), ("elbow brace for pain", 35, "stable"),
        ("tennis elbow support", 35, "borderline"), ("elbow sleeve", 33, "stable"),
        ("dr brace elbow", 35, "protected"), ("elbow brace for gym", 35, "new"),
        ("copper elbow brace", 33, "bleeding"), ("elbow immobilizer", 38, "bleeding"),
        ("elbow brace for weightlifting", 35, "new"), ("elbow brace for tennis", 35, "profitable"),
        ("elbow band", 33, "stable"), ("elbow brace for golf", 35, "profitable"),
        ("elbow brace for work", 35, "stable"), ("elbow brace for epicondylitis", 35, "borderline"),
        ("elbow support brace", 35, "profitable"), ("elbow brace for arthritis", 35, "stable"),
        ("elbow brace for baseball", 35, "new"), ("elbow compression brace", 33, "stable"),
        ("drbrace elbow", 35, "protected"),
    ],
    "Wrist Brace": [
        ("wrist brace", 28, "profitable"), ("carpal tunnel wrist brace", 30, "profitable"),
        ("wrist support", 28, "stable"), ("wrist brace for typing", 28, "stable"),
        ("wrist splint", 28, "stable"), ("wrist brace left hand", 28, "profitable"),
        ("wrist brace right hand", 28, "profitable"), ("wrist brace for carpal tunnel", 30, "stable"),
        ("wrist brace for tendonitis", 28, "trending_bad"), ("wrist compression sleeve", 26, "stable"),
        ("dr brace wrist", 28, "protected"), ("wrist brace for gaming", 28, "new"),
        ("wrist stabilizer", 28, "borderline"), ("night wrist brace", 28, "profitable"),
        ("wrist brace for work", 28, "bleeding"), ("wrist brace for arthritis", 28, "stable"),
        ("wrist brace with thumb support", 30, "profitable"), ("wrist guard", 28, "trending_bad"),
        ("wrist brace for gym", 28, "new"), ("wrist wrap brace", 28, "stable"),
        ("drbrace wrist", 28, "protected"), ("wrist brace for pain", 28, "profitable"),
        ("wrist brace for sprain", 28, "borderline"), ("wrist brace for mouse", 28, "new"),
        ("wrist brace ergonomic", 28, "stable"),
    ],
    "Eye Mask": [
        ("eye mask", 25, "profitable"), ("sleep mask", 25, "profitable"),
        ("eye mask for sleeping", 25, "profitable"), ("weighted eye mask", 28, "stable"),
        ("cooling eye mask", 28, "stable"), ("silk eye mask", 25, "trending_bad"),
        ("eye mask for men", 25, "stable"), ("eye mask for women", 25, "stable"),
        ("blackout sleep mask", 25, "profitable"), ("eye cover for sleep", 25, "stable"),
        ("dr brace eye mask", 25, "protected"), ("3d eye mask", 25, "new"),
        ("contoured sleep mask", 28, "new"), ("eye mask with strap", 25, "bleeding"),
        ("light blocking eye mask", 25, "borderline"), ("eye mask for travel", 25, "profitable"),
        ("sleep mask for side sleepers", 25, "profitable"), ("eye mask for napping", 25, "stable"),
        ("eye mask for migraine", 28, "profitable"), ("eye mask for airplane", 25, "stable"),
        ("drbrace sleep mask", 25, "protected"), ("eye mask comfortable", 25, "stable"),
        ("eye mask blackout", 25, "profitable"), ("sleep mask for men", 25, "stable"),
        ("sleep mask 3d", 25, "new"),
    ],
}

# ── Build ~500 campaigns ─────────────────────────────────────
# OKB is flagship = most campaigns

CAMPAIGN_TEMPLATES = {
    "OKB": [
        # SP Auto
        *[("SP", "auto", f"Auto | {s}") for s in [
            "Discovery", "Close Match", "Loose Match", "Substitutes", "Complements",
            "Research 1", "Research 2", "Research 3", "Seasonal", "New Terms"]],
        # SP Exact
        *[("SP", "exact", f"Exact | {s}") for s in [
            "Main Keywords", "Long Tail", "High Volume", "Converters", "Brand Terms",
            "Size Variants", "Pain Keywords", "Sports", "Medical", "Competitor",
            "Top Performers", "Secondary", "Niche", "Winner Circle"]],
        # SP Broad
        *[("SP", "broad", f"Broad | {s}") for s in [
            "Expansion", "Discovery", "Category", "Seasonal", "Generic",
            "Sports", "Medical", "Competitor", "Long Tail"]],
        # SP Phrase
        *[("SP", "phrase", f"Phrase | {s}") for s in [
            "Core Terms", "Variations", "Medical", "Sports", "Long Tail", "Brand"]],
        # SB
        *[("SB", "headline", f"{s}") for s in [
            "Brand Defense", "Category", "Top Terms", "Competitor", "Lifestyle",
            "Product Line", "Value Props", "Problem Solution", "Best Seller"]],
        # SBV
        *[("SBV", "video", f"{s}") for s in [
            "Top Terms", "Category", "Lifestyle", "Demo", "Testimonial",
            "How To", "Comparison"]],
        # SD
        *[("SD", "display", f"{s}") for s in [
            "Retargeting", "Category Targeting", "Competitor ASIN", "Similar Products"]],
    ],
    "2 Pack": [
        *[("SP", "auto", f"Auto | {s}") for s in ["Discovery", "Close Match", "Loose Match", "Substitutes", "Research 1", "Research 2"]],
        *[("SP", "exact", f"Exact | {s}") for s in ["Main Keywords", "Long Tail", "High Volume", "Converters", "Brand Terms", "Pain Keywords", "Posture", "Bundle", "Top Performers", "Secondary"]],
        *[("SP", "broad", f"Broad | {s}") for s in ["Expansion", "Discovery", "Category", "Pain Relief", "Generic", "Office"]],
        *[("SP", "phrase", f"Phrase | {s}") for s in ["Core Terms", "Variations", "Medical", "Work"]],
        *[("SB", "headline", f"{s}") for s in ["Brand Defense", "Category", "Top Terms", "Competitor", "Value Props", "Bundle Deal"]],
        *[("SBV", "video", f"{s}") for s in ["Top Terms", "Category", "Lifestyle", "Demo", "Posture Fix"]],
        *[("SD", "display", f"{s}") for s in ["Retargeting", "Category Targeting", "Competitor ASIN"]],
    ],
    "Elbow Brace": [
        *[("SP", "auto", f"Auto | {s}") for s in ["Discovery", "Close Match", "Loose Match", "Research 1", "Research 2"]],
        *[("SP", "exact", f"Exact | {s}") for s in ["Main Keywords", "Long Tail", "High Volume", "Converters", "Brand Terms", "Sports", "Medical", "Top Performers"]],
        *[("SP", "broad", f"Broad | {s}") for s in ["Expansion", "Discovery", "Category", "Sports", "Generic"]],
        *[("SP", "phrase", f"Phrase | {s}") for s in ["Core Terms", "Variations", "Sports"]],
        *[("SB", "headline", f"{s}") for s in ["Brand Defense", "Category", "Top Terms", "Competitor", "Sports"]],
        *[("SBV", "video", f"{s}") for s in ["Top Terms", "Category", "Sports", "Demo"]],
        *[("SD", "display", f"{s}") for s in ["Retargeting", "Category Targeting"]],
    ],
    "Wrist Brace": [
        *[("SP", "auto", f"Auto | {s}") for s in ["Discovery", "Close Match", "Loose Match", "Research 1", "Research 2"]],
        *[("SP", "exact", f"Exact | {s}") for s in ["Main Keywords", "Long Tail", "Converters", "Brand Terms", "Office", "Medical", "Top Performers"]],
        *[("SP", "broad", f"Broad | {s}") for s in ["Expansion", "Discovery", "Category", "Carpal Tunnel", "Generic"]],
        *[("SP", "phrase", f"Phrase | {s}") for s in ["Core Terms", "Variations", "Medical"]],
        *[("SB", "headline", f"{s}") for s in ["Brand Defense", "Category", "Top Terms", "Competitor"]],
        *[("SBV", "video", f"{s}") for s in ["Top Terms", "Category", "Office"]],
        *[("SD", "display", f"{s}") for s in ["Retargeting", "Category Targeting"]],
    ],
    "Eye Mask": [
        *[("SP", "auto", f"Auto | {s}") for s in ["Discovery", "Close Match", "Loose Match", "Research 1", "Research 2"]],
        *[("SP", "exact", f"Exact | {s}") for s in ["Main Keywords", "Long Tail", "Converters", "Brand Terms", "Travel", "Sleep", "Top Performers"]],
        *[("SP", "broad", f"Broad | {s}") for s in ["Expansion", "Discovery", "Category", "Sleep", "Generic"]],
        *[("SP", "phrase", f"Phrase | {s}") for s in ["Core Terms", "Variations", "Travel"]],
        *[("SB", "headline", f"{s}") for s in ["Brand Defense", "Category", "Top Terms", "Competitor"]],
        *[("SBV", "video", f"{s}") for s in ["Top Terms", "Category", "Sleep"]],
        *[("SD", "display", f"{s}") for s in ["Retargeting", "Category Targeting"]],
    ],
}

campaigns = []
campaign_keyword_map = {}
campaign_id = 1

for pf_name, templates in CAMPAIGN_TEMPLATES.items():
    kw_list = KEYWORDS[pf_name]
    for camp_type, match_type, suffix in templates:
        cid = f"C{campaign_id:04d}"
        cname = f"{camp_type} | {pf_name} | {suffix}"

        if camp_type == "SD":
            budget = np.random.randint(15, 40)
        elif camp_type in ("SB", "SBV"):
            budget = np.random.randint(20, 55)
        elif match_type == "auto":
            budget = np.random.randint(30, 80)
        elif match_type == "exact":
            budget = np.random.randint(40, 120)
        else:
            budget = np.random.randint(25, 70)

        campaigns.append({
            "campaign_id": cid,
            "campaign_name": cname,
            "product_family": pf_name,
            "campaign_type": camp_type,
            "match_type": match_type,
            "daily_budget": budget,
            "status": "active",
        })

        # Assign keywords
        if match_type == "auto":
            assigned = kw_list[:]
        elif match_type == "exact":
            candidates = [k for k in kw_list if k[2] in ("profitable", "stable", "protected", "borderline")]
            if not candidates:
                candidates = kw_list[:5]
            np.random.shuffle(candidates)
            assigned = candidates[:np.random.randint(4, min(12, len(candidates) + 1))]
        elif match_type == "broad":
            candidates = [k for k in kw_list if k[2] in ("stable", "new", "borderline", "trending_bad", "bleeding")]
            if not candidates:
                candidates = kw_list[:5]
            np.random.shuffle(candidates)
            assigned = candidates[:np.random.randint(4, min(10, len(candidates) + 1))]
        elif match_type == "phrase":
            candidates = [k for k in kw_list if k[2] in ("profitable", "stable")]
            if not candidates:
                candidates = kw_list[:5]
            np.random.shuffle(candidates)
            assigned = candidates[:np.random.randint(3, min(8, len(candidates) + 1))]
        else:
            # SB, SBV, SD
            candidates = [k for k in kw_list if k[2] in ("profitable", "protected", "stable")]
            if not candidates:
                candidates = kw_list[:4]
            np.random.shuffle(candidates)
            assigned = candidates[:np.random.randint(3, min(7, len(candidates) + 1))]

        campaign_keyword_map[cid] = list(assigned)
        campaign_id += 1

# Pad to ~500 with duplicated campaign variants for OKB and 2 Pack
extra_count = 0
pad_list = (["OKB"] * 12 + ["2 Pack"] * 9 + ["Elbow Brace"] * 7 + ["Wrist Brace"] * 5 + ["Eye Mask"] * 5)
for pf_name in pad_list:
    kw_list = KEYWORDS[pf_name]
    for var in range(8):
        cid = f"C{campaign_id:04d}"
        ct = np.random.choice(["SP", "SP", "SP", "SB", "SBV"])
        if ct == "SP":
            mt = np.random.choice(["auto", "exact", "broad", "phrase"])
        elif ct == "SB":
            mt = "headline"
        else:
            mt = "video"
        suffix_num = extra_count + var + 1
        cname = f"{ct} | {pf_name} | Variant {suffix_num}"
        budget = np.random.randint(20, 90)

        campaigns.append({
            "campaign_id": cid,
            "campaign_name": cname,
            "product_family": pf_name,
            "campaign_type": ct,
            "match_type": mt,
            "daily_budget": budget,
            "status": np.random.choice(["active", "active", "active", "paused"], p=[0.85, 0.05, 0.05, 0.05]),
        })

        np.random.shuffle(kw_list)
        assigned = kw_list[:np.random.randint(3, min(8, len(kw_list)))]
        campaign_keyword_map[cid] = list(assigned)
        campaign_id += 1
    extra_count += 8

# Only keep active campaigns for data generation
campaigns_df = pd.DataFrame(campaigns)
campaigns_df.to_csv(os.path.join(OUTPUT_DIR, "campaigns.csv"), index=False)
print(f"Total campaigns: {len(campaigns_df)}")

active_campaigns = campaigns_df[campaigns_df["status"] == "active"]

# ── Generate 60 days of daily search term data ────────────────
end_date = datetime(2026, 2, 13)
start_date = end_date - timedelta(days=59)
dates = pd.date_range(start_date, end_date)

rows = []
for _, camp in active_campaigns.iterrows():
    cid = camp["campaign_id"]
    cname = camp["campaign_name"]
    pf = camp["product_family"]
    camp_type = camp["campaign_type"]
    mt = camp["match_type"]
    daily_budget = camp["daily_budget"]

    assigned_kws = campaign_keyword_map.get(cid, [])
    if not assigned_kws:
        continue

    for kw_name, avg_price, behavior in assigned_kws:
        ad_group = f"{pf} | {kw_name.split()[0].title()}"

        if behavior == "profitable":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 160, 0.055, 0.09, 0.025, 0.15
        elif behavior == "stable":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 120, 0.04, 0.06, 0.03, 0.10
        elif behavior == "bleeding":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 140, 0.045, 0.0, 0.04, 0.08
        elif behavior == "trending_bad":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 110, 0.04, 0.05, 0.035, 0.07
        elif behavior == "new":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 70, 0.03, 0.05, 0.028, 0.04
        elif behavior == "borderline":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 100, 0.04, 0.04, 0.035, 0.06
        elif behavior == "protected":
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 180, 0.06, 0.07, 0.03, 0.20
        else:
            base_imp, base_ctr, conv_r, avg_cpc_mult, tos = 100, 0.04, 0.05, 0.03, 0.08

        avg_cpc = avg_price * avg_cpc_mult

        if camp_type == "SB":
            base_imp = int(base_imp * 1.4); base_ctr *= 0.6
        elif camp_type == "SBV":
            base_imp = int(base_imp * 1.8); base_ctr *= 0.5
        elif camp_type == "SD":
            base_imp = int(base_imp * 2.2); base_ctr *= 0.3; conv_r *= 0.7

        bid = round(avg_cpc * np.random.uniform(1.1, 1.5), 2)

        for d in dates:
            day_idx = (d - start_date).days
            if behavior == "new" and day_idx < 46:
                continue

            dow_factor = 1.08 if d.weekday() < 5 else 0.84
            impressions = int(np.random.poisson(lam=max(8, base_imp)) * dow_factor)

            eff_conv = conv_r
            if behavior == "trending_bad":
                eff_conv = conv_r * max(0.05, 1.0 - (day_idx / 60) * 0.9)
            elif behavior == "borderline":
                eff_conv = conv_r * (1.8 if day_idx <= 30 else 0.25)

            ctr_actual = base_ctr * np.random.uniform(0.7, 1.3)
            clicks = max(0, int(np.random.binomial(impressions, min(0.15, ctr_actual))))
            if clicks == 0:
                continue

            cpc_actual = avg_cpc * np.random.uniform(0.8, 1.25)
            spend = round(clicks * cpc_actual, 2)

            if behavior == "bleeding":
                orders = 1 if np.random.random() < 0.015 else 0
            else:
                orders = int(np.random.binomial(clicks, min(0.3, eff_conv)))

            sales = round(orders * avg_price * np.random.uniform(0.9, 1.1), 2) if orders > 0 else 0.0
            acos = round((spend / sales) * 100, 1) if sales > 0 else 0.0
            top_search = round(min(0.95, max(0.01, tos * np.random.uniform(0.5, 1.5))), 2)

            rows.append({
                "date": d.strftime("%Y-%m-%d"),
                "campaign_id": cid, "campaign_name": cname, "product_family": pf,
                "ad_group": ad_group, "keyword": kw_name, "match_type": mt,
                "search_term": kw_name, "impressions": impressions, "clicks": clicks,
                "spend": spend, "orders": orders, "sales": sales, "acos": acos,
                "cpc": round(cpc_actual, 2), "bid": bid, "top_of_search_pct": top_search,
            })

search_terms_daily = pd.DataFrame(rows)
search_terms_daily.to_csv(os.path.join(OUTPUT_DIR, "search_terms_daily.csv"), index=False)

print(f"Generated {len(search_terms_daily)} rows")
print(f"Date range: {search_terms_daily['date'].min()} to {search_terms_daily['date'].max()}")
print(f"Unique keywords: {search_terms_daily['keyword'].nunique()}")
print(f"Unique campaigns: {search_terms_daily['campaign_name'].nunique()}")
print(f"Files saved to {OUTPUT_DIR}/")
