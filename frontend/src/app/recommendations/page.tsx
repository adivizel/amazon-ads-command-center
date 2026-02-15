"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { Waterfall } from "@/components/waterfall";
import type { WaterfallAgreement as WaterfallAgreementV2 } from "@/components/waterfall";
import {
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Ban,
  Check,
  X,
  CheckCheck,
  GraduationCap,
  Eye,
  CheckCircle,
  ChevronDown,
} from "lucide-react";

/* ── Types matching v2 API ─────────────────────────────────── */

interface WaterfallSignalItem {
  key: string;
  label: string;
  signal: "efficient" | "overspend" | "no_data" | "no_conv";
  spend: number;
  orders: number;
}

interface WaterfallAgreement {
  signals?: WaterfallSignalItem[];
  agreeing: number;
  total: number;
  dominant?: string;
  layers?: string[];
}

interface Recommendation {
  id: string;
  keyword: string;
  campaign: string;
  campaign_type: string;
  product_family: string;
  ad_group: string;
  action: string; // BID_DOWN | BID_UP | BID_UP_NEW | NEGATIVE_CANDIDATE | BUDGET_INCREASE | BUDGET_DECREASE | MANUAL_REVIEW | STABLE
  severity: string;
  reason: string;
  confidence_score: number;
  confidence_level: string; // low | medium | high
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

/* ── Action type config ────────────────────────────────────── */

const actionConfig: Record<string, { label: string; icon: typeof TrendingDown; color: string; bg: string }> = {
  BID_DOWN:            { label: "Bid Down",       icon: TrendingDown,   color: "text-red-400",     bg: "bg-red-500/15" },
  BID_UP:              { label: "Bid Up",         icon: TrendingUp,     color: "text-emerald-400", bg: "bg-emerald-500/15" },
  BID_UP_NEW:          { label: "Bid Up (New)",   icon: TrendingUp,     color: "text-emerald-400", bg: "bg-emerald-500/15" },
  NEGATIVE_CANDIDATE:  { label: "Negative",       icon: Ban,            color: "text-purple-400",  bg: "bg-purple-500/15" },
  MANUAL_REVIEW:       { label: "Manual Review",  icon: Eye,            color: "text-amber-400",   bg: "bg-amber-500/15" },
  STABLE:              { label: "Stable",         icon: CheckCircle,    color: "text-green-400",   bg: "bg-green-500/15" },
  BUDGET_INCREASE:     { label: "Budget Up",      icon: TrendingUp,     color: "text-emerald-400", bg: "bg-emerald-500/15" },
  BUDGET_DECREASE:     { label: "Budget Down",    icon: TrendingDown,   color: "text-red-400",     bg: "bg-red-500/15" },
};

const defaultAction = { label: "Unknown", icon: TrendingDown, color: "text-white/40", bg: "bg-white/10" };

/* ── Confidence config ─────────────────────────────────────── */

const confidenceConfig: Record<string, { label: string; color: string; border: string; bg: string; dot: string }> = {
  high:   { label: "HIGH",   color: "text-emerald-400", border: "border-emerald-500/25", bg: "bg-emerald-500/10", dot: "bg-emerald-400" },
  medium: { label: "MEDIUM", color: "text-amber-400",   border: "border-amber-500/25",   bg: "bg-amber-500/10",   dot: "bg-amber-400" },
  low:    { label: "LOW",    color: "text-blue-400",    border: "border-blue-500/25",    bg: "bg-blue-500/10",    dot: "bg-blue-400" },
};

/* ── Filter options ────────────────────────────────────────── */

const filterOptions = [
  { label: "All",           value: "All" },
  { label: "Bid Down",      value: "BID_DOWN" },
  { label: "Bid Up",        value: "BID_UP" },
  { label: "Negative",      value: "NEGATIVE_CANDIDATE" },
  { label: "Learning",      value: "LEARNING" },
  { label: "Manual Review", value: "MANUAL_REVIEW" },
];

/* ── Waterfall dots component ──────────────────────────────── */

const signalColors: Record<string, string> = {
  efficient: "bg-emerald-400",
  overspend: "bg-red-400",
  no_data: "bg-gray-500",
  no_conv: "bg-purple-400",
};

function WaterfallDots({ agreement }: { agreement: WaterfallAgreement }) {
  const signals = agreement.signals;
  if (signals) {
    return (
      <div className="flex items-center gap-1">
        {signals.map((s) => (
          <div
            key={s.key}
            className={`w-2.5 h-2.5 rounded-full ${signalColors[s.signal] ?? "bg-white/10"}`}
            title={`${s.key}: ${s.signal}`}
          />
        ))}
        <span className="text-[10px] text-white/30 ml-1">
          {agreement.agreeing}/{agreement.total}
        </span>
      </div>
    );
  }
  // Fallback for old format
  const labels = ["1d", "7d", "30d", "∞"];
  return (
    <div className="flex items-center gap-1">
      {labels.map((l, i) => (
        <div
          key={l}
          className={`w-2 h-2 rounded-full ${
            i < agreement.agreeing ? "bg-emerald-400" : "bg-white/10"
          }`}
          title={`${(agreement.layers ?? [])[i] ?? l}`}
        />
      ))}
      <span className="text-[10px] text-white/30 ml-1">
        {agreement.agreeing}/{agreement.total}
      </span>
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────── */

export default function RecommendationsPage() {
  const f = useFilters();
  const [data, setData] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("All");
  const [approved, setApproved] = useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [selectedForBulk, setSelectedForBulk] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<Recommendation[]>(`/api/v1/recommendations?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.portfolio]);

  // Client-side filter for "Learning" (is_learning) and action types
  const filtered = data
    .filter((r) => {
      if (actionFilter === "All") return true;
      if (actionFilter === "LEARNING") return r.is_learning;
      return r.action === actionFilter;
    })
    .filter((r) => !dismissed.has(r.id));

  const handleApprove = (id: string) => {
    setApproved((prev) => new Set(prev).add(id));
    fetchApi("/api/v1/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recommendation_id: id, decision: "approved" }),
    }).catch(() => {});
  };
  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
    fetchApi("/api/v1/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recommendation_id: id, decision: "dismissed" }),
    }).catch(() => {});
  };
  const toggleBulkSelect = (id: string) => {
    setSelectedForBulk((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkApprove = () => {
    setApproved((prev) => {
      const next = new Set(prev);
      selectedForBulk.forEach((id) => next.add(id));
      return next;
    });
    setSelectedForBulk(new Set());
  };

  const selectAllVisible = () => {
    const ids = filtered.map((r) => r.id).filter((id) => !approved.has(id));
    setSelectedForBulk(new Set(ids));
  };

  // Summary stats
  const highCount = data.filter((r) => r.confidence_level === "high").length;
  const medCount = data.filter((r) => r.confidence_level === "medium").length;
  const learningCount = data.filter((r) => r.is_learning).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Recommendations</h1>
        {selectedForBulk.size > 0 && (
          <button
            onClick={handleBulkApprove}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-400 text-sm font-semibold rounded-xl transition-all duration-200"
          >
            <CheckCheck className="w-4 h-4" />
            Approve Selected ({selectedForBulk.size})
          </button>
        )}
      </div>

      {/* Summary Stats */}
      {data.length > 0 && (
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
            <span className="text-[11px] text-white/30">Total</span>
            <span className="text-sm font-bold text-white/80 tabular-nums">{data.length}</span>
            <span className="text-[11px] text-white/30">actions pending</span>
          </div>
          {highCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/[0.06] border border-emerald-500/15 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold text-emerald-400/80 tabular-nums">{highCount} high confidence</span>
            </div>
          )}
          {medCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/[0.06] border border-amber-500/15 rounded-xl">
              <span className="text-[11px] font-bold text-amber-400/80 tabular-nums">{medCount} medium</span>
            </div>
          )}
          {learningCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-500/[0.06] border border-blue-500/15 rounded-xl">
              <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[11px] font-bold text-blue-400/80 tabular-nums">{learningCount} learning</span>
            </div>
          )}
          <button
            onClick={selectAllVisible}
            className="text-[11px] text-blue-400/60 hover:text-blue-400 transition-colors ml-auto"
          >
            Select all visible
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1 w-fit">
        {filterOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setActionFilter(opt.value)}
            className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
              actionFilter === opt.value
                ? "bg-white/[0.08] text-white shadow-sm"
                : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-72 bg-white/[0.03] rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-white/20">
          <p className="text-lg mb-2">No recommendations found</p>
          <p className="text-sm text-white/15">All campaigns are performing within targets</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((rec) => {
            const act = actionConfig[rec.action] || defaultAction;
            const IconComp = act.icon;
            const conf = confidenceConfig[rec.confidence_level] || confidenceConfig.low;
            const isApproved = approved.has(rec.id);
            const isSelected = selectedForBulk.has(rec.id);

            return (
              <div
                key={rec.id}
                className={`relative rounded-2xl border p-5 transition-all duration-200 ${
                  isApproved
                    ? "border-emerald-500/30 bg-emerald-500/[0.04] opacity-60"
                    : rec.is_learning
                    ? "border-blue-500/25 bg-blue-500/[0.03]"
                    : `${conf.border} bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.06)] hover:-translate-y-0.5`
                }`}
              >
                {/* Bulk select checkbox */}
                {!isApproved && (
                  <button
                    onClick={() => toggleBulkSelect(rec.id)}
                    className={`absolute top-3 right-3 w-5 h-5 rounded-md border transition-all duration-200 flex items-center justify-center ${
                      isSelected
                        ? "bg-blue-500/30 border-blue-400/50 text-blue-400"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </button>
                )}

                {/* Learning badge */}
                {rec.is_learning && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[10px] font-bold uppercase text-blue-400/80">
                      Learning Mode
                    </span>
                  </div>
                )}

                {/* Header: action icon + confidence badge + waterfall */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${act.bg} ${act.color}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    {/* Confidence badge */}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${conf.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
                      <span className={`text-[10px] font-bold uppercase ${conf.color}`}>{conf.label}</span>
                    </div>
                  </div>
                  {/* Waterfall agreement */}
                  <WaterfallDots agreement={rec.waterfall_agreement} />
                </div>

                {/* Action type label */}
                <div className="mb-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${act.bg} ${act.color}`}>
                    {act.label}
                  </span>
                </div>

                {/* Product & Keyword */}
                <h3 className="text-[14px] font-bold text-white/90 mb-0.5">{rec.product_family || rec.campaign}</h3>
                <p className="text-[12px] text-white/50 mb-1 truncate">
                  Keyword: <span className="text-white/70 font-medium">{rec.keyword}</span>
                </p>
                <p className="text-[11px] text-white/25 mb-3 truncate">{rec.campaign}</p>

                {/* Reason */}
                <p className="text-xs text-white/40 mb-4 leading-relaxed">{rec.reason}</p>

                {/* Current → Recommended Bid */}
                {rec.recommended_bid != null && (
                  <div className="flex items-center gap-2 text-xs mb-4">
                    <div className="flex-1 bg-white/[0.04] border border-white/[0.06] rounded-xl p-3 text-center">
                      <span className="text-[10px] text-white/25 uppercase tracking-wider block mb-1">Current Bid</span>
                      <span className="text-white/60 font-bold text-sm">{fmtCurrency(rec.current_bid)}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/20 flex-shrink-0" />
                    <div className="flex-1 bg-blue-500/[0.06] border border-blue-500/20 rounded-xl p-3 text-center">
                      <span className="text-[10px] text-blue-400/50 uppercase tracking-wider block mb-1">Recommended</span>
                      <span className="text-blue-400 font-bold text-sm">{fmtCurrency(rec.recommended_bid)}</span>
                    </div>
                  </div>
                )}

                {/* Time layer info + expandable waterfall */}
                <div className="mb-4">
                  <button
                    onClick={() => setExpanded(prev => {
                      const next = new Set(prev);
                      next.has(rec.id) ? next.delete(rec.id) : next.add(rec.id);
                      return next;
                    })}
                    className="flex items-center gap-1.5 text-[10px] text-white/30 hover:text-white/50 transition-colors"
                  >
                    <ChevronDown className={`w-3 h-3 transition-transform ${expanded.has(rec.id) ? "rotate-180" : ""}`} />
                    Waterfall: {rec.time_layer}
                    <span className="text-white/15">({rec.waterfall_agreement.agreeing}/{rec.waterfall_agreement.total} agree)</span>
                  </button>
                  {expanded.has(rec.id) && rec.waterfall_agreement.signals && (
                    <div className="mt-3">
                      <Waterfall agreement={rec.waterfall_agreement as WaterfallAgreementV2} />
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {isApproved ? (
                  <div className="w-full py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    Approved
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(rec.id)}
                      className="flex-1 py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleDismiss(rec.id)}
                      className="py-2.5 px-4 text-xs font-semibold text-white/30 bg-white/[0.04] hover:bg-red-500/10 hover:text-red-400 border border-white/[0.08] rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
