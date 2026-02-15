"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent } from "@/lib/api";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";
import { DataTable, Column } from "@/components/data-table";

const ACOS_TARGET = 25;

interface SearchTerm {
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
  performance: string;
}

function perfBadge(acos: number | null, orders: number): { label: string; className: string } {
  if (orders === 0 || acos === null) return { label: "No Data", className: "bg-white/[0.06] text-white/25 border-white/[0.08]" };
  if (acos <= ACOS_TARGET * 0.8) return { label: "Profitable", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" };
  if (acos <= ACOS_TARGET * 1.1) return { label: "Break Even", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" };
  return { label: "Unprofitable", className: "bg-red-500/15 text-red-400 border-red-500/20" };
}

export default function SearchTermsPage() {
  const f = useFilters();
  const [data, setData] = useState<SearchTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [minClicks, setMinClicks] = useState(0);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
      min_clicks: String(minClicks),
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<SearchTerm[]>(`/api/v1/search-terms?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, minClicks]);

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      if (sortKey === "search_term") return sortDir === "asc" ? a.search_term.localeCompare(b.search_term) : b.search_term.localeCompare(a.search_term);
      const av = (a as Record<string, any>)[sortKey] ?? 0;
      const bv = (b as Record<string, any>)[sortKey] ?? 0;
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir]);

  const columns: Column<SearchTerm>[] = [
    {
      key: "search_term", label: "Search Term", sortable: true,
      render: (r) => <span className="font-semibold text-white text-[13px]">{r.search_term}</span>,
    },
    {
      key: "keyword", label: "Keyword", sortable: true,
      render: (r) => <span className="text-white/35 text-[13px]">{r.keyword}</span>,
    },
    {
      key: "campaign_name", label: "Campaign", sortable: true,
      render: (r) => <span className="text-white/25 text-[11px] max-w-[160px] truncate block">{r.campaign_name}</span>,
    },
    {
      key: "clicks", label: "Clicks", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/50">{fmtNumber(r.clicks)}</span>,
    },
    {
      key: "impressions", label: "Impr", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/30">{fmtNumber(r.impressions)}</span>,
    },
    {
      key: "spend", label: "Spend", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/80">{fmtCurrency(r.spend)}</span>,
    },
    {
      key: "orders", label: "Orders", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/70">{fmtNumber(r.orders)}</span>,
    },
    {
      key: "sales", label: "Sales", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/90 font-medium">{fmtCurrency(r.sales)}</span>,
    },
    {
      key: "acos", label: "ACoS", sortable: true, align: "right",
      render: (r) => {
        if (r.acos === null) return <span className="text-white/20">—</span>;
        const isGood = r.acos <= ACOS_TARGET;
        const isWarn = r.acos <= ACOS_TARGET * 1.2;
        return (
          <span className={`tabular-nums px-2.5 py-1 rounded-lg text-xs font-bold border ${
            isGood ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" :
            isWarn ? "bg-amber-500/15 text-amber-400 border-amber-500/20" :
            "bg-red-500/15 text-red-400 border-red-500/20"
          }`}>{fmtPercent(r.acos)}</span>
        );
      },
    },
    {
      key: "perf", label: "Performance", sortable: false,
      render: (r) => {
        const badge = perfBadge(r.acos, r.orders);
        return <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg border ${badge.className}`}>{badge.label}</span>;
      },
    },
    {
      key: "negative", label: "Neg?", sortable: false, align: "center",
      render: (r) => r.is_negative_candidate
        ? <span className="text-red-400 text-xs font-bold" title={r.negative_reason || "Negative candidate"}>🚫</span>
        : <span className="text-white/10">—</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Search Terms</h1>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">
          <label className="text-[11px] text-white/30 font-medium">Min Clicks</label>
          <input
            type="range"
            min={0}
            max={20}
            value={minClicks}
            onChange={(e) => setMinClicks(Number(e.target.value))}
            className="w-28 accent-blue-500"
          />
          <span className="text-xs font-bold text-white/70 tabular-nums bg-white/[0.06] px-2 py-0.5 rounded-md min-w-[28px] text-center">{minClicks}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
          <span className="text-[11px] text-white/30">Showing</span>
          <span className="text-[11px] font-bold text-white/70 tabular-nums">{sorted.length}</span>
          <span className="text-[11px] text-white/30">terms</span>
        </div>
      </div>

      {loading ? (
        <div className="h-96 bg-white/[0.03] rounded-2xl animate-pulse" />
      ) : (
        <DataTable
          columns={columns}
          data={sorted}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
          getRowKey={(r) => `${r.search_term}::${r.keyword}`}
          rowClassName={(r) => r.is_negative_candidate ? "!bg-red-500/[0.04]" : ""}
          expandedRow={(r) => (
            <div className="max-w-lg space-y-3">
              <p className="text-xs text-white/50 leading-relaxed">{r.negative_reason || "No additional reasoning available."}</p>
              <div className="grid grid-cols-3 gap-3 text-[11px]">
                <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-3">
                  <span className="text-white/25 text-[10px] uppercase tracking-wider block mb-1">CTR</span>
                  <span className="text-white/80 font-bold">{fmtPercent(r.ctr)}</span>
                </div>
                <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-3">
                  <span className="text-white/25 text-[10px] uppercase tracking-wider block mb-1">CVR</span>
                  <span className="text-white/80 font-bold">{fmtPercent(r.cvr)}</span>
                </div>
                <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-3">
                  <span className="text-white/25 text-[10px] uppercase tracking-wider block mb-1">Negative</span>
                  <span className={`font-bold ${r.is_negative_candidate ? "text-red-400" : "text-emerald-400"}`}>
                    {r.is_negative_candidate ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}
