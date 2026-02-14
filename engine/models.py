from dataclasses import dataclass, field
from enum import Enum
from typing import Optional


class ActionType(Enum):
    BID_DOWN = "BID_DOWN"
    BID_UP = "BID_UP"
    BID_UP_NEW = "BID_UP_NEW"
    NEGATIVE_CANDIDATE = "NEGATIVE_CANDIDATE"
    BUDGET_INCREASE = "BUDGET_INCREASE"
    BUDGET_DECREASE = "BUDGET_DECREASE"
    MANUAL_REVIEW = "MANUAL_REVIEW"
    STABLE = "STABLE"


class Severity(Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    OPPORTUNITY = "opportunity"
    INFO = "info"
    STABLE = "stable"


ACTION_SEVERITY = {
    ActionType.NEGATIVE_CANDIDATE: Severity.CRITICAL,
    ActionType.BID_DOWN: Severity.WARNING,
    ActionType.MANUAL_REVIEW: Severity.WARNING,
    ActionType.BUDGET_DECREASE: Severity.WARNING,
    ActionType.BID_UP: Severity.OPPORTUNITY,
    ActionType.BID_UP_NEW: Severity.OPPORTUNITY,
    ActionType.BUDGET_INCREASE: Severity.OPPORTUNITY,
    ActionType.STABLE: Severity.STABLE,
}


@dataclass
class Recommendation:
    keyword: str
    campaign: str
    campaign_type: str  # SP, SB, SBV, SD
    product_family: str
    ad_group: str
    current_bid: float
    recommended_bid: Optional[float]
    bid_change: Optional[float]  # exact dollar amount (+/-)
    action: ActionType
    severity: Severity
    reason: str  # English
    confidence_score: int  # 0-100
    time_layer: str  # "1d", "7d", "30d", "lifetime"
    # Multi-period data
    spend_1d: float = 0.0
    orders_1d: int = 0
    spend_7d: float = 0.0
    orders_7d: int = 0
    spend_30d: float = 0.0
    orders_30d: int = 0
    cpa_7d: Optional[float] = None
    cpa_30d: Optional[float] = None
    cpa_lifetime: Optional[float] = None
    top_of_search_pct: Optional[float] = None
    is_protected: bool = False
    # Campaign-level budget fields
    budget_current: Optional[float] = None
    budget_recommended: Optional[float] = None
    budget_utilization_pct: Optional[float] = None
