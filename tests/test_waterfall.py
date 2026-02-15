"""Tests for waterfall agreement computation."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from api.data_service import _layer_signal, _waterfall_agreement
from engine.rules import Recommendation


def test_layer_signal_no_data():
    assert _layer_signal(0, 0) == "no_data"


def test_layer_signal_no_conv():
    assert _layer_signal(15.0, 0) == "no_conv"


def test_layer_signal_efficient():
    # CPA = 10/1 = 10, under 30 threshold
    assert _layer_signal(10.0, 1) == "efficient"


def test_layer_signal_overspend():
    # CPA = 100/1 = 100, over 30 threshold
    assert _layer_signal(100.0, 1) == "overspend"


def _make_rec(**kwargs) -> Recommendation:
    defaults = dict(
        keyword="test", campaign="camp", campaign_type="SP",
        product_family="pf", ad_group="ag",
        action_type="BID_DOWN", severity="medium",
        reason="test", confidence_score=50, time_layer="7d",
        current_bid=1.0, recommended_bid=0.8, bid_change=-0.2,
        spend_1d=5, orders_1d=1, spend_7d=20, orders_7d=2,
        spend_30d=80, orders_30d=5, cpa_7d=10, cpa_30d=16,
        cpa_lifetime=15, top_of_search_pct=0.5, is_protected=False,
        budget_current=50, budget_recommended=None, budget_utilization_pct=0.8,
    )
    defaults.update(kwargs)
    from types import SimpleNamespace
    # Recommendation is a namedtuple-like; use SimpleNamespace
    r = SimpleNamespace(**defaults)
    # Map action to have .value
    from enum import Enum
    class FakeAction:
        value = defaults["action_type"]
    class FakeSeverity:
        value = defaults["severity"]
    r.action = FakeAction()
    r.severity = FakeSeverity()
    return r


def test_waterfall_agreement_structure():
    rec = _make_rec()
    result = _waterfall_agreement(rec)
    assert "signals" in result
    assert len(result["signals"]) == 4
    assert result["total"] == 4
    assert result["agreeing"] >= 1
    assert result["dominant"] in ("efficient", "overspend", "no_data", "no_conv")


def test_waterfall_agreement_all_efficient():
    rec = _make_rec(spend_1d=5, orders_1d=1, spend_7d=10, orders_7d=2, spend_30d=20, orders_30d=3)
    result = _waterfall_agreement(rec)
    assert result["dominant"] == "efficient"
    assert result["agreeing"] == 4  # all layers efficient


def test_waterfall_agreement_no_data():
    rec = _make_rec(spend_1d=0, orders_1d=0, spend_7d=0, orders_7d=0, spend_30d=0, orders_30d=0)
    result = _waterfall_agreement(rec)
    assert result["dominant"] == "no_data"


def test_waterfall_signals_have_keys():
    rec = _make_rec()
    result = _waterfall_agreement(rec)
    keys = [s["key"] for s in result["signals"]]
    assert keys == ["1d", "7d", "30d", "lifetime"]
