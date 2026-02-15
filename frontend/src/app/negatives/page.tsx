"use client";

import { useEffect, useState, useMemo } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent } from "@/lib/api";
import { Ban, Check, CheckCheck, AlertTriangle } from "lucide-react";

interface NegativeCandidate {
  search_term: string;
  keyword: string;
  match_type: string;
  campaign_name: string;
  product_family: string;
  clicks: number;
  impressions: number;
  spend: number;
  orders: number;
  sales: number;
  acos: number | null;
  ctr: number;
  cvr: number;
  is_negative_candidate: boolean;
  negative_reason: string | null;
}

export default function NegativesPage() {
  const f = useFilters();
  const [data, setData] = useState<NegativeCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState<Set<number>>(new Set());
  const [selectedForBulk, setSelectedForBulk] = useState<Set<number>>(new Set());

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
      min_clicks: "0",
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<NegativeCandidate[]>(`/api/v1/search-terms?${params}`)
      .then(all => setData(all.filter(r => r.is_negative_candidate)))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio]);

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => b.spend - a.spend);
  }, [data]);

  const handleAdd = (idx: number) => {
    setAdded(prev => new Set(prev).add(idx));
  };

  const toggleSelect = (idx: number) => {
    setSelectedForBulk(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleBulkAdd = () => {
    setAdded(prev => {
      const next = new Set(prev);
      selectedForBulk.forEach(i => next.add(i));
      return next;
    });
    setSelectedForBulk(new Set());
  };

  const totalWastedSpend = sorted.reduce((acc, r, i) => acc + (added.has(i) ? 0 : r.spend), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
            <Ban className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Negative Candidates</h1>
            <p className="text-[12px] text-white/30">Search terms wasting spend without converting</p>
          </div>
        </div>
        {selectedForBulk.size > 0 && (
          <button
            onClick={handleBulkAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 text-sm font-semibold rounded-xl transition-all duration-200"
          >
            <CheckCheck className="w-4 h-4" />
            Add {selectedForBulk.size} as Negatives
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 px-4 py-2.5 bg-red-500/[0.06] border border-red-500/15 rounded-xl">
          <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
          <span className="text-[11px] text-white/40">{sorted.length} candidates</span>
          <span className="text-[11px] text-white/20">•</span>
          <span className="text-[11px] text-red-400/80 font-bold">{fmtCurrency(totalWastedSpend)} wasted</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-white/[0.03] rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-24 text-white/20">
          <Ban className="w-12 h-12 mx-auto mb-4 text-white/10" />
          <p className="text-lg mb-2">No negative candidates</p>
          <p className="text-sm text-white/15">All search terms are performing well</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((term, i) => {
            const isAdded = added.has(i);
            const isSelected = selectedForBulk.has(i);

            return (
              <div
                key={i}
                className={`rounded-2xl border p-5 transition-all duration-200 ${
                  isAdded
                    ? "border-emerald-500/20 bg-emerald-500/[0.03] opacity-50"
                    : "border-white/[0.08] bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.06)]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      {!isAdded && (
                        <button
                          onClick={() => toggleSelect(i)}
                          className={`w-5 h-5 rounded-md border transition-all duration-200 flex items-center justify-center flex-shrink-0 ${
                            isSelected
                              ? "bg-red-500/30 border-red-400/50 text-red-400"
                              : "border-white/10 hover:border-white/20"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </button>
                      )}
                      <h3 className="text-[14px] font-bold text-white/90 truncate">&quot;{term.search_term}&quot;</h3>
                    </div>
                    <p className="text-[11px] text-white/25 mb-3 truncate">{term.campaign_name}</p>

                    {/* Metrics row */}
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-white/25 uppercase">Spend</span>
                        <span className="text-[12px] font-bold text-red-400 tabular-nums">{fmtCurrency(term.spend)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-white/25 uppercase">Clicks</span>
                        <span className="text-[12px] font-medium text-white/60 tabular-nums">{fmtNumber(term.clicks)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-white/25 uppercase">Conv</span>
                        <span className="text-[12px] font-medium text-white/60 tabular-nums">{fmtNumber(term.orders)}</span>
                      </div>
                      {term.acos !== null && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-white/25 uppercase">ACoS</span>
                          <span className="text-[12px] font-bold text-red-400 tabular-nums">{fmtPercent(term.acos)}</span>
                        </div>
                      )}
                    </div>

                    {/* Reason */}
                    {term.negative_reason && (
                      <p className="text-[11px] text-white/30 mt-2 italic">{term.negative_reason}</p>
                    )}
                  </div>

                  {/* Action */}
                  <div className="flex-shrink-0">
                    {isAdded ? (
                      <div className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                        <Check className="w-3.5 h-3.5" />
                        Added
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAdd(i)}
                        className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all duration-200"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        Add Negative
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
