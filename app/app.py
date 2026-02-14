import streamlit as st
import sys
from pathlib import Path

# Path setup
sys.path.insert(0, str(Path(__file__).parent.parent))
sys.path.insert(0, str(Path(__file__).parent))

from utils import load_css
from pages import action_center, analytics, settings

# ── Page Config ───────────────────────────────────────────────
st.set_page_config(
    page_title="Command Center · Dr. Brace",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ── Load CSS ──────────────────────────────────────────────────
load_css()

# ── Sidebar ───────────────────────────────────────────────────
with st.sidebar:
    st.markdown('''
        <div style="padding: 8px 0 4px 0;">
            <div class="brand-mark"><span>⚡</span> COMMAND CENTER</div>
            <div class="brand-sub">Dr. Brace · Amazon Ads</div>
        </div>
    ''', unsafe_allow_html=True)

    st.markdown("---")

    page = st.radio(
        "Navigation",
        ["⚡  Action Center", "📊  Analytics", "⚙️  Settings"],
        label_visibility="collapsed",
    )

    st.markdown('<div style="flex:1"></div>', unsafe_allow_html=True)
    st.markdown("")
    st.markdown("")
    st.markdown("")
    st.markdown('<div class="phase-tag">Phase 1 · Observer Mode</div>', unsafe_allow_html=True)

# ── Routing ───────────────────────────────────────────────────
if "Action Center" in page:
    action_center.render()
elif "Analytics" in page:
    analytics.render()
elif "Settings" in page:
    settings.render()
