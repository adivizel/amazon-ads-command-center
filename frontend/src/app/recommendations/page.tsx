"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { ArrowRight, TrendingDown, TrendingUp, Pause, Ban, Check, X, CheckCheck, GraduationCap } from "lucide-react";

interface Recommendation {
  type: string;
  target: string;
  campaign: string;
  product_family: string;
  reason: string;
  metrics: Record<string, unknown>;
  current_value: number;
  suggested_value: number;
  impact_estimate: string;
  priority: string;
  is_learning?: boolean;
}

const typeIcons: Record<string, typeof TrendingDown> = {
  reduce_bid: TrendingDown,
  increase_bid: TrendingUp,
  pause: Pause,
  add_negative: Ban,
};

const typeIconColors: Record<string, string> = {
  reduce_bid: "bg-red-500/15 text-red-400",
  increase_bid: "bg-emerald-500/15 text-emerald-400",
  pause: "bg-amber-500/15 text-amber-400",
  add_negative: "bg-purple-500/15 text-purple-400",
};

const confidenceConfig: Record<string, { label: string; color: string; border: string; bg: string; dot: string }> = {
  high: { label: "High Confidence", color: "text-emerald-400", border: "border-emerald-500/25", bg: "bg-emerald-500/10", dot: "bg-emerald-400" },
  medium: { label: "Medium Confidence", color: "text-amber-400", border: "border-amber-500/25", bg: "bg-amber-500/10", dot: "bg-amber-400" },
  low: { label: "Low Confidence", color: "text-blue-400", border: "border-blue-500/25", bg: "bg-blue-500/10", dot: "bg-blue-400" },
};

const typeOptions = ["All", "Reduce Bid", "Increase Bid", "Pause", "Add Negative"];
const typeMap: Record<string, string> = {
  "Reduce Bid": "reduce_bid", "Increase Bid": "increase_bid", "Pause": "pause", "Add Negative": "add_negative",
};

const confidenceOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };

export default function RecommendationsPage() {
  const f = useFilters();
  const [data, setData] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("All");
  const [approved, setApproved] = useState<Set<number>>(new Set());
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [selectedForBulk, setSelectedForBulk] = useState<Set<number>>(new Set());

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<Recommendation[]>(`/api/v1/recommendations?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.portfolio]);

  const filtered = (typeFilter === "All" ? data : data.filter(r => r.type === typeMap[typeFilter]))
    .filter((_, i) => !dismissed.has(i))
    .sort((a, b) => (confidenceOrder[a.priority] ?? 2) - (confidenceOrder[b.priority] ?? 2));

  const handleApprove = (idx: number) => {
    setApproved(prev => new Set(prev).add(idx));
  };

  const handleDismiss = (idx: number) => {
    setDismissed(prev => new Set(prev).add(idx));
  };

  const toggleBulkSelect = (idx: number) => {
    setSelectedForBulk(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleBulkApprove = () => {
    setApproved(prev => {
      const next = new Set(prev);
      selectedForBulk.forEach(i => next.add(i));
      return next;
    });
    setSelectedForBulk(new Set());
  };

  const selectAllVisible = () => {
    const indices = filtered.map((_, i) => data.indexOf(filtered[i])).filter(i => i >= 0 && !approved.has(i));
    setSelectedForBulk(new Set(indices));
  };

  // Summary stats
  const highCount = data.filter(r => r.priority === "high").length;
  const medCount = data.filter(r => r.priority === "medium").length;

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
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
              <span className="text-[11px] font-bold text-emerald-400/80 tabular-nums">{highCount} high confidence</span>
            </div>
          )}
          {medCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/[0.06] border border-amber-500/15 rounded-xl">
              <span className="text-[11px] font-bold text-amber-400/80 tabular-nums">{medCount} medium</span>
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
        {typeOptions.map(t => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
              typeFilter === t
                ? "bg-white/[0.08] text-white shadow-sm"
                : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
            }`}
          >
            {t}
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
          {filtered.map((rec, i) => {
            const realIdx = data.indexOf(rec);
            const IconComp = typeIcons[rec.type] || TrendingDown;
            const iconColor = typeIconColors[rec.type] || "bg-white/10 text-white/40";
            const conf = confidenceConfig[rec.priority] || confidenceConfig.low;
            const isApproved = approved.has(realIdx);
            const isSelected = selectedForBulk.has(realIdx);
            const isLearning = rec.is_learning || rec.product_family?.toLowerCase().includes("new");

            return (
              <div
                key={i}
                className={`relative rounded-2xl border p-5 transition-all duration-200 ${
                  isApproved
                    ? "border-emerald-500/30 bg-emerald-500/[0.04] opacity-60"
                    : isLearning
                    ? `${conf.border} bg-blue-500/[0.03]`
                    : `${conf.border} bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.06)] hover:-translate-y-0.5`
                }`}
              >
                {/* Bulk select checkbox */}
                {!isApproved && (
                  <button
                    onClick={() => toggleBulkSelect(realIdx)}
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
                {isLearning && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[10px] font-bold uppercase text-blue-400/80">Learning Mode — Softer Recommendation</span>
                  </div>
                )}

                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColor}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    {/* Confidence badge */}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${conf.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
                      <span className={`text-[10px] font-bold uppercase ${conf.color}`}>{conf.label}</span>
                    </div>
                  </div>
                </div>

                {/* Product & Keyword */}
                <h3 className="text-[14px] font-bold text-white/90 mb-0.5">{rec.product_family || rec.campaign}</h3>
                <p className="text-[12px] text-white/50 mb-1 truncate">Keyword: <span className="text-white/70 font-medium">{rec.target}</span></p>
                <p className="text-[11px] text-white/25 mb-3 truncate">{rec.campaign}</p>

                {/* Reason */}
                <p className="text-xs text-white/40 mb-4 leading-relaxed">{rec.reason}</p>

                {/* Current → Recommended Bid */}
                {(rec.current_value != null || rec.suggested_value != null) && (
                  <div className="flex items-center gap-2 text-xs mb-4">
                    {rec.current_value != null && (
                      <div className="flex-1 bg-white/[0.04] border border-white/[0.06] rounded-xl p-3 text-center">
                        <span className="text-[10px] text-white/25 uppercase tracking-wider block mb-1">Current Bid</span>
                        <span className="text-white/60 font-bold text-sm">{fmtCurrency(rec.current_value)}</span>
                      </div>
                    )}
                    {rec.current_value != null && rec.suggested_value != null && (
                      <ArrowRight className="w-4 h-4 text-white/20 flex-shrink-0" />
                    )}
                    {rec.suggested_value != null && (
                      <div className="flex-1 bg-blue-500/[0.06] border border-blue-500/20 rounded-xl p-3 text-center">
                        <span className="text-[10px] text-blue-400/50 uppercase tracking-wider block mb-1">Recommended</span>
                        <span className="text-blue-400 font-bold text-sm">{fmtCurrency(rec.suggested_value)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Impact */}
                {rec.impact_estimate && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 mb-4">
                    <span className="text-[10px] text-white/25 uppercase tracking-wider">Expected Impact</span>
                    <p className="text-[12px] text-white/60 font-medium">{rec.impact_estimate}</p>
                  </div>
                )}

                {/* Action Buttons */}
                {isApproved ? (
                  <div className="w-full py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    Approved
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(realIdx)}
                      className="flex-1 py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleDismiss(realIdx)}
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
