"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber } from "@/lib/api";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";
import { Ban, Check, CheckCheck, AlertTriangle, ChevronDown, ChevronRight, ArrowUpDown } from "lucide-react";

interface WaterfallSignal {
  key: string;
  label: string;
  signal: string;
  spend: number;
  orders: number;
}

interface WaterfallAgreement {
  signals: WaterfallSignal[];
  agreeing: number;
  total: number;
  dominant: string;
}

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
  confidence_score: number;
  confidence_level: string;
  waterfall_agreement: WaterfallAgreement;
  negative_reason: string | null;
}

type SortOption = "spend" | "clicks" | "confidence";

const CONFIDENCE_COLORS: Record<string, string> = {
  high: "text-emerald-400 bg-emerald-500/15 border-emerald-500/25",
  medium: "text-amber-400 bg-amber-500/15 border-amber-500/25",
  low: "text-red-400 bg-red-500/15 border-red-500/25",
};

const SIGNAL_COLORS: Record<string, string> = {
  no_conv: "bg-red-500",
  overspend: "bg-amber-500",
  efficient: "bg-emerald-500",
  no_data: "bg-white/10",
};

function NegativesContent() {
  const f = useFilters();
  const [data, setData] = useState<NegativeCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [selectedForBulk, setSelectedForBulk] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<SortOption>("spend");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ sort_by: sortBy });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<NegativeCandidate[]>(`/api/v1/negatives?${params}`)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load negatives"))
      .finally(() => setLoading(false));
  }, [f.portfolio, sortBy]);

  useEffect(() => { loadData(); }, [loadData]);

  // Group by product family
  const grouped = useMemo(() => {
    const groups: Record<string, NegativeCandidate[]> = {};
    for (const item of data) {
      const pf = item.product_family || "Other";
      if (!groups[pf]) groups[pf] = [];
      groups[pf].push(item);
    }
    return groups;
  }, [data]);

  const totalWastedSpend = useMemo(
    () => data.reduce((acc, r) => acc + (added.has(r.search_term) ? 0 : r.spend), 0),
    [data, added]
  );

  const makeKey = (item: NegativeCandidate) => `${item.search_term}::${item.campaign_name}`;

  const handleAdd = useCallback(async (item: NegativeCandidate) => {
    const key = makeKey(item);
    try {
      await fetchApi("/api/v1/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendation_id: `neg-${key}`,
          decision: "approved",
        }),
      });
    } catch {
      // best effort
    }
    setAdded(prev => new Set(prev).add(key));
  }, []);

  const toggleSelect = (item: NegativeCandidate) => {
    const key = makeKey(item);
    setSelectedForBulk(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleBulkAdd = useCallback(async () => {
    const items = data.filter(d => selectedForBulk.has(makeKey(d)));
    await Promise.allSettled(
      items.map(item =>
        fetchApi("/api/v1/decisions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recommendation_id: `neg-${makeKey(item)}`,
            decision: "approved",
          }),
        })
      )
    );
    setAdded(prev => {
      const next = new Set(prev);
      selectedForBulk.forEach(k => next.add(k));
      return next;
    });
    setSelectedForBulk(new Set());
  }, [data, selectedForBulk]);

  const toggleGroup = (pf: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (next.has(pf)) next.delete(pf);
      else next.add(pf);
      return next;
    });
  };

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
        <div className="flex items-center gap-3">
          {/* Sort dropdown */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl">
            <ArrowUpDown className="w-3.5 h-3.5 text-white/40" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-[11px] text-white/60 outline-none cursor-pointer"
            >
              <option value="spend" className="bg-[#08080d]">Sort by Spend</option>
              <option value="clicks" className="bg-[#08080d]">Sort by Clicks</option>
              <option value="confidence" className="bg-[#08080d]">Sort by Confidence</option>
            </select>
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
      </div>

      {/* Summary with potential savings */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="px-6 py-4 bg-gradient-to-r from-red-500/[0.08] to-transparent border border-red-500/15 rounded-2xl">
          <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Potential Savings</p>
          <p className="text-2xl font-bold text-red-400">{fmtCurrency(totalWastedSpend)}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11px] text-white/40">{data.length} candidates</span>
          <span className="text-[11px] text-white/20">•</span>
          <span className="text-[11px] text-white/40">Threshold: $7 spend, &gt;4 clicks, 0 conv</span>
        </div>
      </div>

      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : data.length === 0 ? (
        <div className="text-center py-24 text-white/20">
          <Ban className="w-12 h-12 mx-auto mb-4 text-white/10" />
          <p className="text-lg mb-2">No negative candidates</p>
          <p className="text-sm text-white/15">All search terms are performing well</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([pf, items]) => {
            const isCollapsed = collapsedGroups.has(pf);
            const pfSpend = items.reduce((s, i) => s + i.spend, 0);
            return (
              <div key={pf} className="rounded-2xl border border-white/[0.08] bg-[rgba(255,255,255,0.02)] overflow-hidden">
                {/* Group header */}
                <button
                  onClick={() => toggleGroup(pf)}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isCollapsed ? <ChevronRight className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                    <span className="text-[13px] font-bold text-white/80">{pf}</span>
                    <span className="text-[11px] text-white/30">{items.length} terms</span>
                  </div>
                  <span className="text-[12px] font-bold text-red-400">{fmtCurrency(pfSpend)}</span>
                </button>

                {!isCollapsed && (
                  <div className="px-3 pb-3 space-y-2">
                    {items.map((term) => {
                      const key = makeKey(term);
                      const isAdded = added.has(key);
                      const isSelected = selectedForBulk.has(key);
                      const confClass = CONFIDENCE_COLORS[term.confidence_level] || CONFIDENCE_COLORS.low;

                      return (
                        <div
                          key={key}
                          className={`rounded-xl border p-4 transition-all duration-200 ${
                            isAdded
                              ? "border-emerald-500/20 bg-emerald-500/[0.03] opacity-50"
                              : "border-white/[0.06] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.05)]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                {!isAdded && (
                                  <button
                                    onClick={() => toggleSelect(term)}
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
                                {/* Confidence badge */}
                                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${confClass}`}>
                                  {term.confidence_level}
                                </span>
                                {/* Waterfall agreement */}
                                <span className="text-[10px] text-white/30">
                                  {term.waterfall_agreement.agreeing}/{term.waterfall_agreement.total} agree
                                </span>
                              </div>
                              <p className="text-[11px] text-white/25 mb-3 truncate">{term.campaign_name}</p>

                              {/* Metrics row */}
                              <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-white/25 uppercase">Spend</span>
                                  <span className={`text-[12px] font-bold tabular-nums ${term.spend > 7 ? "text-red-400" : "text-white/60"}`}>
                                    {fmtCurrency(term.spend)}
                                  </span>
                                  {term.spend > 7 && <span className="text-[9px] text-red-400/60">&gt;$7</span>}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-white/25 uppercase">Clicks</span>
                                  <span className={`text-[12px] font-medium tabular-nums ${term.clicks > 4 ? "text-amber-400" : "text-white/60"}`}>
                                    {fmtNumber(term.clicks)}
                                  </span>
                                  {term.clicks > 4 && <span className="text-[9px] text-amber-400/60">&gt;4</span>}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-white/25 uppercase">Conv</span>
                                  <span className="text-[12px] font-medium text-white/60 tabular-nums">{fmtNumber(term.orders)}</span>
                                </div>
                              </div>

                              {/* Waterfall mini visualization */}
                              <div className="flex items-center gap-1 mt-3">
                                {term.waterfall_agreement.signals.map((sig) => (
                                  <div key={sig.key} className="flex flex-col items-center gap-0.5">
                                    <div className={`w-8 h-2 rounded-full ${SIGNAL_COLORS[sig.signal] || SIGNAL_COLORS.no_data}`} />
                                    <span className="text-[8px] text-white/20">{sig.key}</span>
                                  </div>
                                ))}
                              </div>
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
                                  onClick={() => handleAdd(term)}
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
          })}
        </div>
      )}
    </div>
  );
}

export default function NegativesPage() {
  return (
    <ErrorBoundary>
      <NegativesContent />
    </ErrorBoundary>
  );
}
