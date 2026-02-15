# 🎯 Amazon Ads Command Center - Dr. Brace

Phase 1: **The Observer** — ניטור והמלצות אוטומטיות לפרסום באמזון.

## Quick Start

```bash
pip install -r requirements.txt
python data/generate_demo.py
streamlit run app/app.py
```

## Architecture

- **engine/** — Waterfall rule engine (4 layers: Emergency → Short → Medium → Lifetime)
- **app/** — Streamlit dashboard (Hebrew RTL UI)
- **data/demo/** — Realistic demo data for Dr. Brace orthopedic products
- **config/** — Target CPA/ACoS configuration

## Pages

1. **מרכז פעולות** — Action center with recommendations, filtering, approve/reject
2. **אנליטיקס** — Spend/sales trends, ACoS charts, product family breakdown
3. **הגדרות** — Edit target CPA/ACoS per product family
