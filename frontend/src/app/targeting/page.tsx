"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent } from "@/lib/api";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";
import { ChevronUp, ChevronDown } from "lucide-react";

const ACOS_TARGET = 25;

interface WaterfallPeriod {
  clicks: number;
  orders: number;
  spend: number;
  sales: number;
  acos: number | null;
  impressions: number;
}

interface TargetingRow {
  keyword: string;
  match_type: string;
  campaign_name: string;
  product_family: string;
  current_bid: number;
  suggested_bid: number;
  day1: WaterfallPeriod;
  day7: WaterfallPeriod;
  day30: WaterfallPeriod;
  lifetime: WaterfallPeriod;
  flag: string;
  recommendation: string;
  recommendation_reason: string;
}

function WaterfallCell({ period, label }: { period: WaterfallPeriod; label: string }) {
  // Determine severity color
  let borderColor = "border-l-white/10";
  let bgClass = "bg-white/[0.02]";
  let acosColor = "text-white/40";

  if (period.acos !== null && period.orders > 0) {
    if (period.acos <= ACOS_TARGET * 0.8) {
      borderColor = "border-l-emerald-500";
      bgClass = "bg-emerald-500/[0.06]";
      acosColor = "text-emerald-400";
    } else if (period.acos <= ACOS_TARGET) {
      borderColor = "border-l-emerald-500/60";
      bgClass = "bg-emerald-500/[0.04]";
      acosColor = "text-emerald-400/80";
    } else if (period.acos <= ACOS_TARGET * 1.2) {
      borderColor = "border-l-amber-500";
      bgClass = "bg-amber-500/[0.06]";
      acosColor = "text-amber-400";
    } else {
      borderColor = "border-l-red-500";
      bgClass = "bg-red-500/[0.06]";
      acosColor = "text-red-400";
    }
  } else if (label === "day1" && period.clicks >= 2 && period.orders === 0) {
    borderColor = "border-l-red-500";
    bgClass = "bg-red-500/[0.08]";
  } else if (period.clicks > 0 && period.orders === 0) {
    borderColor = "border-l-amber-500/50";
    bgClass = "bg-amber-500/[0.04]";
  }

  return (
    <div className={`rounded-lg border-l-[3px] ${borderColor} ${bgClass} px-2.5 py-2 text-[11px] tabular-nums min-w-[100px] space-y-0.5`}>
      {/* ACoS prominent */}
      <div className={`text-base font-bold ${acosColor}`}>
        {period.acos !== null ? fmtPercent(period.acos) : "—"}
      </div>
      <div className="flex items-center gap-3 text-[10px]">
        <span className="text-white/30">{period.clicks}c</span>
        <span className="text-white/30">{period.orders}o</span>
        <span className="text-white/25">{fmtCurrency(period.spend)}</span>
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

function TargetingInner() {
  const searchParams = useSearchParams();
  const f = useFilters();
  const [data, setData] = useState<TargetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("lifetime_spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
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
    fetchApi<TargetingRow[]>(`/api/v1/targeting?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, campaignFilter]);

  const campaigns = useMemo(() => {
    const set = new Set(data.map(d => d.campaign_name));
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
      else if (sortKey === "yesterday_clicks") { av = a.day1.clicks; bv = b.day1.clicks; }
      else if (sortKey === "days_7_acos") { av = a.day7.acos ?? 999; bv = b.day7.acos ?? 999; }
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir]);

  const SortHeader = ({ label, sortKeyName, className }: { label: string; sortKeyName: string; className?: string }) => (
    <th
      className={`px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider cursor-pointer hover:text-white/50 select-none whitespace-nowrap transition-colors ${className || ""}`}
      onClick={() => handleSort(sortKeyName)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {sortKey === sortKeyName && (
          sortDir === "asc" ? <ChevronUp className="w-2.5 h-2.5 text-blue-400" /> : <ChevronDown className="w-2.5 h-2.5 text-blue-400" />
        )}
      </span>
    </th>
  );

  const matchStyles: Record<string, string> = {
    exact: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    phrase: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    broad: "bg-white/[0.06] text-white/40 border-white/[0.08]",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Targeting</h1>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <select
          value={campaignFilter}
          onChange={(e) => setCampaignFilter(e.target.value)}
          className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2 text-xs text-white outline-none max-w-[300px] truncate cursor-pointer hover:bg-white/[0.06] transition-colors"
        >
          {campaigns.map(c => (
            <option key={c} value={c} className="bg-[#0c0c14]">{c === "All" ? "All Campaigns" : c}</option>
          ))}
        </select>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
          <span className="text-[11px] text-white/30">Showing</span>
          <span className="text-[11px] font-bold text-white/70 tabular-nums">{sorted.length}</span>
          <span className="text-[11px] text-white/30">targets</span>
        </div>
      </div>

      {loading ? (
        <div className="h-96 bg-white/[0.03] rounded-2xl animate-pulse" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)]">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 z-10 bg-[#0a0a12]">
              <tr>
                <SortHeader label="Keyword" sortKeyName="keyword" className="text-left" />
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-left">Match</th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-left">Campaign</th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-red-400/50">Yesterday</span>
                </th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-orange-400/50">7 Days</span>
                </th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-center border-l border-white/[0.06]">
                  <span className="text-amber-400/50">30 Days</span>
                </th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-center border-l border-white/[0.06]">Lifetime</th>
                <th className="px-3 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider text-center border-l border-white/[0.06]">Rec</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-white/20 text-sm">No targeting data found</td>
                </tr>
              ) : sorted.map((row, i) => {
                const rowKey = `${row.keyword}::${row.campaign_name}`;
                return (
                <>
                  <tr
                    key={rowKey}
                    className={`border-t border-white/[0.04] hover:bg-white/[0.04] transition-all duration-150 cursor-pointer ${i % 2 === 1 ? "bg-white/[0.01]" : ""}`}
                    onClick={() => setExpandedKey(expandedKey === rowKey ? null : rowKey)}
                  >
                    <td className="px-3 py-2.5">
                      <span className="font-semibold text-white text-[13px]">{row.keyword}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${matchStyles[row.match_type] || matchStyles.broad}`}>
                        {row.match_type}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-white/30 text-[11px] max-w-[160px] truncate block">{row.campaign_name}</span>
                    </td>
                    <td className="px-2 py-2 border-l border-white/[0.06]">
                      <WaterfallCell period={row.day1} label="day1" />
                    </td>
                    <td className="px-2 py-2 border-l border-white/[0.06]">
                      <WaterfallCell period={row.day7} label="day7" />
                    </td>
                    <td className="px-2 py-2 border-l border-white/[0.06]">
                      <WaterfallCell period={row.day30} label="day30" />
                    </td>
                    <td className="px-2 py-2 border-l border-white/[0.06]">
                      <WaterfallCell period={row.lifetime} label="lifetime" />
                    </td>
                    <td className="px-3 py-2.5 text-center border-l border-white/[0.06]">
                      {row.recommendation && row.recommendation !== "none" ? (
                        <span className="text-lg" title={row.recommendation}>
                          {recIcons[row.recommendation] || "💡"}
                        </span>
                      ) : (
                        <span className="text-white/10">—</span>
                      )}
                    </td>
                  </tr>
                  {expandedKey === rowKey && row.recommendation && row.recommendation !== "none" && (
                    <tr key={`${rowKey}-exp`} className="bg-white/[0.02]">
                      <td colSpan={8} className="px-6 py-5">
                        <div className="max-w-2xl space-y-4">
                          <h3 className="text-sm font-bold text-white">Recommendation Details</h3>
                          <p className="text-xs text-white/50 leading-relaxed">{row.recommendation_reason || row.recommendation}</p>
                          <div className="grid grid-cols-2 gap-3 text-xs max-w-sm">
                            <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
                              <span className="text-white/25 text-[10px] uppercase tracking-wider block mb-1">Current Bid</span>
                              <span className="text-white text-lg font-bold">{fmtCurrency(row.current_bid)}</span>
                            </div>
                            {row.suggested_bid !== undefined && (
                              <div className="bg-blue-500/[0.08] border border-blue-500/20 rounded-xl p-4">
                                <span className="text-blue-400/50 text-[10px] uppercase tracking-wider block mb-1">Suggested Bid</span>
                                <span className="text-blue-400 text-lg font-bold">{fmtCurrency(row.suggested_bid)}</span>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-4 gap-3 text-[11px]">
                            {(["day1", "day7", "day30", "lifetime"] as const).map((period) => {
                              const p = row[period];
                              return (
                                <div key={period} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                                  <span className="text-white/25 text-[10px] uppercase tracking-wider block mb-2">
                                    {period === "day1" ? "Yesterday" : period === "day7" ? "7 Days" : period === "day30" ? "30 Days" : "Lifetime"}
                                  </span>
                                  <div className="space-y-1">
                                    <div className="flex justify-between"><span className="text-white/30">Clicks</span><span className="text-white/60">{p.clicks}</span></div>
                                    <div className="flex justify-between"><span className="text-white/30">Orders</span><span className="text-white/60">{p.orders}</span></div>
                                    <div className="flex justify-between"><span className="text-white/30">Spend</span><span className="text-white/60">{fmtCurrency(p.spend)}</span></div>
                                    <div className="flex justify-between"><span className="text-white/30">ACoS</span><span className={p.acos !== null ? (p.acos <= ACOS_TARGET ? "text-emerald-400" : "text-red-400") : "text-white/20"}>{p.acos !== null ? fmtPercent(p.acos) : "—"}</span></div>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function TargetingPage() {
  return <Suspense fallback={<div className="h-96 bg-white/[0.03] rounded-2xl animate-pulse" />}><TargetingInner /></Suspense>;
}
