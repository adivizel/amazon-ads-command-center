"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { useToast } from "@/components/toast";

interface Recommendation {
  id: string;
  type: string;
  level: string;
  priority: string;
  target: string;
  campaign: string;
  reason: string;
  current_value?: string;
  suggested_value?: string;
  impact?: string;
  suggested_action: string;
}

const typeIcons: Record<string, string> = {
  reduce_bid: "⬇️", increase_bid: "⬆️", pause: "⏸", add_negative: "🚫",
};

const priorityStyles: Record<string, string> = {
  high: "bg-red-500/15 text-red-400 border-red-500/20",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  low: "bg-blue-500/15 text-blue-400 border-blue-500/20",
};

const levelOptions = ["All", "Targeting", "Search Terms"];
const typeOptions = ["All", "Reduce Bid", "Increase Bid", "Pause", "Add Negative"];
const typeMap: Record<string, string> = {
  "Reduce Bid": "reduce_bid", "Increase Bid": "increase_bid", "Pause": "pause", "Add Negative": "add_negative",
};

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Recommendations" },
];

export default function RecommendationsPage() {
  const f = useFilters();
  const toastCtx = useToast();
  const [data, setData] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    if (levelFilter !== "All") params.set("level", levelFilter.toLowerCase());
    fetchApi<Recommendation[]>(`/api/v1/recommendations?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.portfolio, levelFilter]);

  const filtered = typeFilter === "All"
    ? data
    : data.filter(r => r.type === typeMap[typeFilter]);

  function handleApprove(rec: Recommendation) {
    toastCtx.toast(`Approved: ${rec.target}`, "success");
  }

  function handleReject(rec: Recommendation) {
    toastCtx.toast(`Rejected: ${rec.target}`, "warning");
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Recommendations"
        subtitle={`${filtered.length} actionable recommendations`}
        breadcrumbs={breadcrumbs}
      />

      <div className="flex items-center gap-3">
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
        >
          {levelOptions.map(l => <option key={l} value={l} className="bg-[#0c0c14]">{l}</option>)}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
        >
          {typeOptions.map(t => <option key={t} value={t} className="bg-[#0c0c14]">{t}</option>)}
        </select>
        <span className="text-xs text-white/30">{filtered.length} recommendations</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => (
            <LoadingSkeleton key={i} variant="card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/20">No recommendations found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((rec, i) => (
            <div
              key={rec.id || i}
              className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-4 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_20px_rgba(16,185,129,0.05)] transition-all duration-200"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{typeIcons[rec.type] || "💡"}</span>
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${priorityStyles[rec.priority] || priorityStyles.low}`}>
                    {rec.priority}
                  </span>
                </div>
                <span className="text-[10px] text-white/20 uppercase">{rec.level}</span>
              </div>

              {/* Target */}
              <h3 className="text-sm font-semibold text-white mb-0.5">{rec.target}</h3>
              <p className="text-[11px] text-white/30 mb-2">{rec.campaign}</p>

              {/* Reason */}
              <p className="text-xs text-white/50 mb-3">{rec.reason}</p>

              {/* Values */}
              {(rec.current_value || rec.suggested_value) && (
                <div className="flex items-center gap-2 text-xs mb-3">
                  {rec.current_value && (
                    <span className="bg-white/5 px-2 py-1 rounded text-white/40">{rec.current_value}</span>
                  )}
                  {rec.current_value && rec.suggested_value && <span className="text-white/20">→</span>}
                  {rec.suggested_value && (
                    <span className="bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded text-blue-400">{rec.suggested_value}</span>
                  )}
                </div>
              )}

              {/* Impact */}
              {rec.impact && (
                <p className="text-[11px] text-white/30 mb-3">Impact: {rec.impact}</p>
              )}

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleApprove(rec)}
                  className="flex-1 py-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-lg transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(rec)}
                  className="flex-1 py-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-lg transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
