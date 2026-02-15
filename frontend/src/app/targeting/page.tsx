"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent } from "@/lib/api";
import { ChevronUp, ChevronDown, Columns3 } from "lucide-react";

const ACOS_TARGET = 25;

interface WaterfallPeriod {
  clicks: number;
  orders: number;
  spend: number;
  acos: number | null;
}

interface TargetingRow {
  id: string;
  keyword: string;
  match_type: string;
  campaign: string;
  campaign_id: string;
  bid: number;
  yesterday: WaterfallPeriod;
  days_7: WaterfallPeriod;
  days_30: WaterfallPeriod;
  lifetime: WaterfallPeriod;
  recommendation?: {
    type: string;
    reason: string;
    suggested_bid?: number;
    impact?: string;
  };
}

function WaterfallCell({ period, label }: { period: WaterfallPeriod; label: string }) {
  let bgClass = "bg-white/[0.03]";

  if (label === "yesterday" && period.clicks >= 2 && period.orders === 0) {
    bgClass = "bg-red-500/15 border-red-500/20";
  } else if (label === "days_7" && period.acos !== null && period.acos > ACOS_TARGET * 1.2) {
    bgClass = "bg-orange-500/15 border-orange-500/20";
  } else if (label === "days_30" && period.acos !== null && period.acos > ACOS_TARGET) {
    bgClass = "bg-amber-500/15 border-amber-500/20";
  } else if (period.acos !== null && period.acos < ACOS_TARGET && period.orders > 0) {
    bgClass = "bg-emerald-500/10 border-emerald-500/20";
  }

  return (
    <div className={`rounded px-2 py-1.5 border border-transparent ${bgClass} text-[11px] tabular-nums min-w-[100px]`}>
      <div className="flex justify-between">
        <span className="text-white/40">Clicks</span>
        <span className="text-white/70">{period.clicks}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-white/40">Orders</span>
        <span className="text-white/70">{period.orders}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-white/40">Spend</span>
        <span className="text-white/70">{fmtCurrency(period.spend)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-white/40">ACoS</span>
        <span className={period.acos !== null ? (period.acos <= ACOS_TARGET ? "text-emerald-400" : "text-red-400") : "text-white/30"}>
          {period.acos !== null ? fmtPercent(period.acos) : "—"}
        </span>
      </div>
    </div>
  );
}

const recIcons: Record<string, string> = {
  reduce_bid: "⬇️",
  increase_bid: "⬆️",
  pause: "⏸",
  add_negative: "🚫",
};

import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";
import { Suspense } from "react";

function TargetingInner() {
  const searchParams = useSearchParams();
  const f = useFilters();
  const [data, setData] = useState<TargetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState("lifetime_spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [campaignFilter, setCampaignFilter] = useState(searchParams.get("campaign_id") || "All");

  useEffect(() => {
    if (searchParams.get("campaign_id")) {
      setCampaignFilter(searchParams.get("campaign_id")!);
    }
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    if (campaignFilter !== "All") params.set("campaign_id", campaignFilter);
    setError(null);
    fetchApi<TargetingRow[]>(`/api/v1/targeting?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load targeting data"); })
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, campaignFilter]);

  // Get unique campaigns for filter
  const campaigns = useMemo(() => {
    const set = new Set(data.map(d => d.campaign));
    return ["All", ...Array.from(set)];
  }, [data]);

  const handleSort = (key: string) => {
    setSortDir(sortKey === key && sortDir === "asc" ? "desc" : "asc");
    setSortKey(key);
  };

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      let av = 0, bv = 0;
      if (sortKey === "keyword") return sortDir === "asc" ? a.keyword.localeCompare(b.keyword) : b.keyword.localeCompare(a.keyword);
      if (sortKey === "lifetime_spend") { av = a.lifetime.spend; bv = b.lifetime.spend; }
      else if (sortKey === "lifetime_acos") { av = a.lifetime.acos ?? 999; bv = b.lifetime.acos ?? 999; }
      else if (sortKey === "yesterday_clicks") { av = a.yesterday.clicks; bv = b.yesterday.clicks; }
      else if (sortKey === "days_7_acos") { av = a.days_7.acos ?? 999; bv = b.days_7.acos ?? 999; }
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir]);

  const SortHeader = ({ label, sortKeyName }: { label: string; sortKeyName: string }) => (
    <th
      className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider cursor-pointer hover:text-white/60 select-none whitespace-nowrap"
      onClick={() => handleSort(sortKeyName)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {sortKey === sortKeyName && (
          sortDir === "asc" ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />
        )}
      </span>
    </th>
  );

  const reload = () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ start_date: f.startDate, end_date: f.endDate });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    if (campaignFilter !== "All") params.set("campaign_id", campaignFilter);
    fetchApi<TargetingRow[]>(`/api/v1/targeting?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load targeting data"); })
      .finally(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Targeting"
        subtitle="Manage keywords and targeting across campaigns"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Targeting" },
        ]}
      />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <select
          value={campaignFilter}
          onChange={(e) => setCampaignFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none max-w-[300px] truncate"
        >
          {campaigns.map(c => (
            <option key={c} value={c} className="bg-[#0c0c14]">{c === "All" ? "All Campaigns" : c}</option>
          ))}
        </select>
        <span className="text-xs text-white/30">{sorted.length} targets</span>
      </div>

      {loading ? (
        <LoadingSkeleton variant="table-row" count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/[0.03]">
                <SortHeader label="Keyword" sortKeyName="keyword" />
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Match</th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Campaign</th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-red-400/60">Yesterday</span>
                </th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-orange-400/60">7 Days</span>
                </th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-amber-400/60">30 Days</span>
                </th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center border-l border-white/[0.06]">Lifetime</th>
                <th className="px-2 py-2 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center border-l border-white/[0.06]">Rec</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-white/20 text-sm">No targeting data found</td>
                </tr>
              ) : sorted.map((row) => (
                <>
                  <tr
                    key={row.id}
                    className="border-t border-white/[0.04] hover:bg-white/[0.03] transition-colors cursor-pointer"
                    onClick={() => setExpandedId(expandedId === row.id ? null : row.id)}
                  >
                    <td className="px-2 py-2">
                      <span className="font-medium text-white text-xs">{row.keyword}</span>
                    </td>
                    <td className="px-2 py-2">
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        row.match_type === "exact" ? "bg-emerald-500/15 text-emerald-400" :
                        row.match_type === "phrase" ? "bg-blue-500/15 text-blue-400" :
                        "bg-white/10 text-white/50"
                      }`}>{row.match_type}</span>
                    </td>
                    <td className="px-2 py-2">
                      <span className="text-white/40 text-[11px] max-w-[160px] truncate block">{row.campaign}</span>
                    </td>
                    <td className="px-2 py-1.5 border-l border-white/[0.06]">
                      <WaterfallCell period={row.yesterday} label="yesterday" />
                    </td>
                    <td className="px-2 py-1.5 border-l border-white/[0.06]">
                      <WaterfallCell period={row.days_7} label="days_7" />
                    </td>
                    <td className="px-2 py-1.5 border-l border-white/[0.06]">
                      <WaterfallCell period={row.days_30} label="days_30" />
                    </td>
                    <td className="px-2 py-1.5 border-l border-white/[0.06]">
                      <WaterfallCell period={row.lifetime} label="lifetime" />
                    </td>
                    <td className="px-2 py-2 text-center border-l border-white/[0.06]">
                      {row.recommendation ? (
                        <span className="text-lg" title={row.recommendation.type}>
                          {recIcons[row.recommendation.type] || "💡"}
                        </span>
                      ) : (
                        <span className="text-white/10">—</span>
                      )}
                    </td>
                  </tr>
                  {expandedId === row.id && row.recommendation && (
                    <tr key={`${row.id}-exp`} className="bg-white/[0.02]">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="max-w-2xl space-y-3">
                          <h3 className="text-sm font-semibold text-white">Why this recommendation</h3>
                          <p className="text-xs text-white/50">{row.recommendation.reason}</p>
                          <div className="grid grid-cols-4 gap-3 text-xs">
                            <div className="bg-white/[0.03] rounded-lg p-3">
                              <span className="text-white/30 block mb-1">Current Bid</span>
                              <span className="text-white font-semibold">{fmtCurrency(row.bid)}</span>
                            </div>
                            {row.recommendation.suggested_bid !== undefined && (
                              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                                <span className="text-blue-400/60 block mb-1">Suggested Bid</span>
                                <span className="text-blue-400 font-semibold">{fmtCurrency(row.recommendation.suggested_bid)}</span>
                              </div>
                            )}
                            {row.recommendation.impact && (
                              <div className="bg-white/[0.03] rounded-lg p-3 col-span-2">
                                <span className="text-white/30 block mb-1">Estimated Impact</span>
                                <span className="text-white/70">{row.recommendation.impact}</span>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-[11px]">
                            {(["yesterday", "days_7", "days_30", "lifetime"] as const).map((period) => {
                              const key = period === "yesterday" ? "yesterday" : period;
                              const p = row[key as keyof TargetingRow] as WaterfallPeriod;
                              return (
                                <div key={period} className="bg-white/[0.02] rounded p-2">
                                  <span className="text-white/30 block mb-1 capitalize">{period.replace("_", " ")}</span>
                                  <div className="space-y-0.5">
                                    <div className="flex justify-between"><span className="text-white/40">Clicks</span><span>{p.clicks}</span></div>
                                    <div className="flex justify-between"><span className="text-white/40">Orders</span><span>{p.orders}</span></div>
                                    <div className="flex justify-between"><span className="text-white/40">Spend</span><span>{fmtCurrency(p.spend)}</span></div>
                                    <div className="flex justify-between"><span className="text-white/40">ACoS</span><span>{p.acos !== null ? fmtPercent(p.acos) : "—"}</span></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      )}
    </div>
  );
}

export default function TargetingPage() {
  return <Suspense fallback={<div className="h-96 bg-white/[0.03] rounded-xl animate-pulse" />}><TargetingInner /></Suspense>;
}
