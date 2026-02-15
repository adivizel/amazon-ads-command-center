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
  state?: string;
  status?: string;
  match_type?: string;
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
  timestamp?: string;
  decided_at?: string;
  recommendation_summary?: string;
  keyword?: string;
  campaign?: string;
  action?: string;
  reason?: string;
}

export interface DecisionsResponse {
  decisions: Decision[];
  total: number;
  page: number;
  page_size: number;
}

// ── Negatives ────────────────────────────────────────────────

export interface NegativeCandidate {
  keyword?: string;
  search_term: string;
  campaign?: string;
  campaign_name?: string;
  campaign_id?: string;
  ad_group?: string;
  product_family?: string;
  match_type: string;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number | null;
  cpc?: number;
  confidence_level: string;
  confidence_score: number;
  waterfall_agreement: WaterfallAgreement;
  negative_reason?: string | null;
}

// ── Search Terms ─────────────────────────────────────────────

export interface SearchTerm {
  search_term: string;
  keyword: string;
  campaign?: string;
  campaign_name?: string;
  campaign_id?: string;
  ad_group?: string;
  product_family?: string;
  match_type: string;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number | null;
  cpc?: number;
  ctr?: number;
  cvr?: number;
  is_negative_candidate?: boolean;
  negative_reason?: string | null;
  performance?: string;
}

// ── Targeting ────────────────────────────────────────────────

export interface WaterfallPeriod {
  period?: string;
  spend: number;
  orders: number;
  clicks: number;
  signal?: string;
  sales: number;
  acos: number | null;
  impressions: number;
}

export interface TargetingRow {
  keyword: string;
  campaign?: string;
  campaign_name?: string;
  campaign_id?: string;
  ad_group?: string;
  match_type: string;
  product_family?: string;
  bid?: number;
  current_bid?: number;
  suggested_bid?: number;
  spend?: number;
  clicks?: number;
  impressions?: number;
  orders?: number;
  sales?: number;
  acos?: number | null;
  cpc?: number;
  waterfall?: WaterfallPeriod[];
  day1: WaterfallPeriod;
  day7: WaterfallPeriod;
  day30: WaterfallPeriod;
  lifetime: WaterfallPeriod;
  flag: string;
  recommendation: string;
  recommendation_reason: string;
}

// ── Harvest / Competitor ─────────────────────────────────────

export interface HarvestCandidate {
  search_term: string;
  campaign: string;
  ad_group?: string;
  product_family?: string;
  match_type: string;
  clicks: number;
  orders: number;
  sales: number;
  spend: number;
  acos?: number | null;
  cpa: number;
  cvr?: number;
  suggested_bid: number;
  suggested_match?: string;
  suggested_match_type?: string;
  score?: number;
}

export interface CompetitorTerm {
  search_term: string;
  campaign: string;
  product_family?: string;
  impressions: number;
  clicks: number;
  spend: number;
  ctr?: number;
  orders?: number;
  position_estimate?: string;
  threat_level?: string;
  competitive_pressure?: string;
}

// ── Dashboard ────────────────────────────────────────────────

export interface DashboardProduct {
  name: string;
  target_cpa: number;
  campaigns_count: number;
  spend_1d: number;
  orders_1d: number;
  cpa_1d: number;
  cpa_7d: number;
  cpa_30d: number;
  health: string;
  recommendations_count: number;
  critical_count: number;
}

export interface DashboardData {
  kpis: {
    total_spend_1d: number;
    total_orders_1d: number;
    overall_cpa_1d: number;
    overall_cpa_7d: number;
    active_campaigns: number;
    open_recommendations: number;
    critical_count: number;
  };
  products: DashboardProduct[];
}

// ── Settings ─────────────────────────────────────────────────

export interface ProductTarget {
  target_cpa: number;
  target_acos: number;
  priority: string;
}

export interface SettingsData {
  product_families: Record<string, ProductTarget>;
  defaults: Record<string, number>;
}

// ── Product Detail ───────────────────────────────────────────

export interface ProductCampaign {
  campaign_id: string;
  campaign_name: string;
  campaign_type: string;
  match_type: string;
  daily_budget: number;
  spend_1d: number;
  orders_1d: number;
  cpa_1d: number;
  cpa_7d: number;
  budget_utilization: number;
  health: string;
  recommendations_count: number;
  status: string;
}

export interface ProductRecommendation {
  id: string;
  keyword: string;
  campaign: string;
  action: string;
  severity: string;
  reason: string;
  current_bid: number;
  recommended_bid: number;
  bid_change: number;
  confidence?: number;
}

export interface DailyData {
  date: string;
  spend: number;
  sales: number;
  orders: number;
  cpa: number;
}

export interface ProductData {
  product: {
    name: string;
    target_cpa: number;
    health: string;
  };
  kpis: {
    spend_1d: number;
    spend_7d: number;
    spend_30d: number;
    orders_1d: number;
    orders_7d: number;
    orders_30d: number;
    cpa_1d: number;
    cpa_7d: number;
    cpa_30d: number;
  };
  campaigns: ProductCampaign[];
  recommendations: ProductRecommendation[];
  daily_performance: DailyData[];
}

// ── Campaign Detail ──────────────────────────────────────────

export interface CampaignKeyword {
  keyword: string;
  match_type: string;
  bid: number;
  impressions_7d: number;
  clicks_7d: number;
  spend_7d: number;
  orders_7d: number;
  cpa_7d: number;
  acos_7d: number;
  top_of_search_pct: number;
  recommendation: {
    id: string;
    action: string;
    severity: string;
    reason: string;
    current_bid: number;
    recommended_bid: number;
    bid_change: number;
  } | null;
  health: string;
}

export interface CampaignData {
  campaign: {
    campaign_id: string;
    campaign_name: string;
    campaign_type: string;
    match_type: string;
    product_family: string;
    daily_budget: number;
    status: string;
    health: string;
    target_cpa: number;
    target_acos: number;
  };
  kpis: {
    spend_1d: number;
    spend_7d: number;
    spend_30d: number;
    clicks_1d: number;
    clicks_7d: number;
    clicks_30d: number;
    orders_1d: number;
    orders_7d: number;
    orders_30d: number;
    cpa_1d: number;
    cpa_7d: number;
    cpa_30d: number;
    acos_1d: number;
    acos_7d: number;
    acos_30d: number;
  };
  budget: {
    daily_budget: number;
    spend_today: number;
    utilization: number;
    recommendation: string | null;
    recommended_budget: number | null;
    reason: string;
  };
  keywords: CampaignKeyword[];
  daily_performance?: { date: string; spend: number; orders: number }[];
}

// ── Keyword Detail ───────────────────────────────────────────

export interface WaterfallLayer {
  clicks: number;
  spend: number;
  orders: number;
  cpa: number | null;
  acos: number | null;
  status: string;
  reason: string;
}

export interface KeywordData {
  keyword: string;
  campaign_id: string;
  campaign_name: string;
  product_family: string;
  match_type: string;
  current_bid: number;
  target_cpa: number;
  is_protected: boolean;
  top_of_search_pct: number;
  waterfall: {
    layer_1d: WaterfallLayer;
    layer_7d: WaterfallLayer;
    layer_30d: WaterfallLayer;
    layer_lifetime: WaterfallLayer;
  };
  recommendation: {
    id: string;
    action: string;
    severity: string;
    reason: string;
    confidence_score: number;
    time_layer: string;
    current_bid: number;
    recommended_bid: number;
    bid_change: number;
  } | null;
  daily_data: { date: string; spend: number; orders: number; clicks: number }[];
}

// ── Analytics ────────────────────────────────────────────────

export interface DailyTrend {
  date: string;
  spend: number;
  sales: number;
  orders: number;
  acos: number;
}

export interface ProductBreakdown {
  product_family: string;
  spend: number;
  sales: number;
  orders: number;
}

export interface KeywordRow {
  keyword: string;
  spend: number;
  orders: number;
  acos: number;
}

export interface AcosDaily {
  date: string;
  acos: number;
  target: number;
}

export interface AnalyticsData {
  daily_trend: DailyTrend[];
  by_product: ProductBreakdown[];
  by_campaign_type: { type: string; spend: number; sales: number }[];
  top_keywords: KeywordRow[];
  acos_daily: AcosDaily[];
}
