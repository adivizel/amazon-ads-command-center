/* ── Shared TypeScript interfaces for Amazon Ads Command Center ── */

// ── Waterfall / Rule Engine ──────────────────────────────────

export interface WaterfallSignalItem {
  key: string;
  label: string;
  signal: "efficient" | "overspend" | "no_data" | "no_conv";
  spend: number;
  orders: number;
}

export interface WaterfallAgreement {
  signals?: WaterfallSignalItem[];
  agreeing: number;
  total: number;
  dominant?: string;
  layers?: string[];
}

// ── Recommendation ───────────────────────────────────────────

export type ActionType =
  | "BID_DOWN"
  | "BID_UP"
  | "BID_UP_NEW"
  | "NEGATIVE_CANDIDATE"
  | "BUDGET_INCREASE"
  | "BUDGET_DECREASE"
  | "MANUAL_REVIEW"
  | "STABLE"
  | "LEARNING";

export type ConfidenceLevel = "low" | "medium" | "high";

export interface Recommendation {
  id: string;
  keyword: string;
  campaign: string;
  campaign_type: string;
  product_family: string;
  ad_group: string;
  action: string;
  severity: string;
  reason: string;
  confidence_score: number;
  confidence_level: ConfidenceLevel;
  time_layer: string;
  is_learning: boolean;
  waterfall_agreement: WaterfallAgreement;
  current_bid: number;
  recommended_bid: number | null;
  bid_change: number | null;
  spend_1d: number;
  orders_1d: number;
  spend_7d: number;
  orders_7d: number;
  spend_30d: number;
  orders_30d: number;
  cpa_7d: number | null;
  cpa_30d: number | null;
  cpa_lifetime: number | null;
  is_protected: boolean;
}

// ── Portfolio / Dashboard ────────────────────────────────────

export interface Product {
  product_family: string;
  sales: number;
  spend: number;
  acos: number;
  roas: number;
  orders: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cvr: number;
  cpc: number;
  cpa: number;
  cpa_target: number;
  campaign_count: number;
}

export interface PortfolioData {
  totals: {
    sales: number;
    spend: number;
    acos: number;
    roas: number;
    orders: number;
    impressions: number;
    clicks: number;
    ctr: number;
    cvr: number;
    cpc: number;
  };
  products: Product[];
  daily_trend: Array<{ date: string; sales: number; spend: number; acos: number }>;
}

// ── Campaign ─────────────────────────────────────────────────

export interface Campaign {
  campaign_id: string;
  campaign_name: string;
  campaign_type: string;
  product_family: string;
  state: string;
  daily_budget: number;
  spend: number;
  sales: number;
  acos: number;
  roas: number;
  orders: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cvr: number;
  cpc: number;
}

// ── Decision Log ─────────────────────────────────────────────

export interface Decision {
  id: string;
  recommendation_id: string;
  decision: "approved" | "dismissed";
  timestamp: string;
  recommendation_summary?: string;
  keyword?: string;
  campaign?: string;
  action?: string;
}

export interface DecisionsResponse {
  decisions: Decision[];
  total: number;
  page: number;
  page_size: number;
}

// ── Negatives ────────────────────────────────────────────────

export interface NegativeCandidate {
  keyword: string;
  campaign: string;
  campaign_id: string;
  ad_group: string;
  match_type: string;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number | null;
  cpc: number;
  confidence_level: string;
  confidence_score: number;
  waterfall_agreement: WaterfallAgreement;
}

// ── Search Terms ─────────────────────────────────────────────

export interface SearchTerm {
  search_term: string;
  keyword: string;
  campaign: string;
  campaign_id: string;
  ad_group: string;
  match_type: string;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number | null;
  cpc: number;
  cvr: number;
}

// ── Targeting ────────────────────────────────────────────────

export interface WaterfallPeriod {
  period: string;
  spend: number;
  orders: number;
  clicks: number;
  signal: string;
}

export interface TargetingRow {
  keyword: string;
  campaign: string;
  campaign_id: string;
  ad_group: string;
  match_type: string;
  bid: number;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number | null;
  cpc: number;
  waterfall?: WaterfallPeriod[];
}

// ── Harvest / Competitor ─────────────────────────────────────

export interface HarvestCandidate {
  search_term: string;
  campaign: string;
  ad_group: string;
  match_type: string;
  clicks: number;
  orders: number;
  sales: number;
  spend: number;
  acos: number | null;
  cvr: number;
  suggested_bid: number;
  suggested_match: string;
  score: number;
}

export interface CompetitorTerm {
  search_term: string;
  campaign: string;
  impressions: number;
  clicks: number;
  spend: number;
  position_estimate: string;
  threat_level: string;
}
