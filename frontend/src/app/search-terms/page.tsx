"use client";

import { useEffect, useState, useMemo } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent } from "@/lib/api";
import { DataTable, Column } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";

const ACOS_TARGET = 25;

interface SearchTerm {
  id: string;
  search_term: string;
  keyword: string;
  campaign: string;
  clicks: number;
  impressions: number;
  spend: number;
  orders: number;
  sales: number;
  acos: number | null;
  ctr: number;
  cvr: number;
  negative_candidate: boolean;
  reasoning?: string;
}

function perfBadge(acos: number | null, orders: number): { label: string; className: string } {
  if (orders === 0 || acos === null) return { label: "No Data", className: "bg-white/10 text-white/30" };
  if (acos <= ACOS_TARGET * 0.8) return { label: "Profitable", className: "bg-emerald-500/15 text-emerald-400" };
  if (acos <= ACOS_TARGET * 1.1) return { label: "Break Even", className: "bg-amber-500/15 text-amber-400" };
  return { label: "Unprofitable", className: "bg-red-500/15 text-red-400" };
}

export default function SearchTermsPage() {
  const f = useFilters();
  const [data, setData] = useState<SearchTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
    fetchApi<SearchTerm[]>(`/api/v1/search-terms?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load search terms"); })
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
      render: (r) => <span className="font-medium text-white text-xs">{r.search_term}</span>,
    },
    {
      key: "keyword", label: "Keyword", sortable: true,
      render: (r) => <span className="text-white/40 text-xs">{r.keyword}</span>,
    },
    {
      key: "campaign", label: "Campaign", sortable: true,
      render: (r) => <span className="text-white/30 text-[11px] max-w-[160px] truncate block">{r.campaign}</span>,
    },
    {
      key: "clicks", label: "Clicks", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtNumber(r.clicks)}</span>,
    },
    {
      key: "impressions", label: "Impr", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/40">{fmtNumber(r.impressions)}</span>,
    },
    {
      key: "spend", label: "Spend", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.spend)}</span>,
    },
    {
      key: "orders", label: "Orders", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtNumber(r.orders)}</span>,
    },
    {
      key: "sales", label: "Sales", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.sales)}</span>,
    },
    {
      key: "acos", label: "ACoS", sortable: true, align: "right",
      render: (r) => (
        <span className={`tabular-nums text-xs ${r.acos !== null && r.acos <= ACOS_TARGET ? "text-emerald-400" : r.acos !== null ? "text-red-400" : "text-white/30"}`}>
          {r.acos !== null ? fmtPercent(r.acos) : "—"}
        </span>
      ),
    },
    {
      key: "perf", label: "Performance", sortable: false,
      render: (r) => {
        const badge = perfBadge(r.acos, r.orders);
        return <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${badge.className}`}>{badge.label}</span>;
      },
    },
    {
      key: "negative", label: "Neg?", sortable: false, align: "center",
      render: (r) => r.negative_candidate ? <span title="Negative candidate">🚫</span> : <span className="text-white/10">—</span>,
    },
  ];

  const reload = () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ start_date: f.startDate, end_date: f.endDate, min_clicks: String(minClicks) });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<SearchTerm[]>(`/api/v1/search-terms?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load search terms"); })
      .finally(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search Terms"
        subtitle="Analyze search term performance and find negative candidates"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Search Terms" },
        ]}
      />

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-xs text-white/40">Min Clicks:</label>
          <input
            type="range"
            min={0}
            max={20}
            value={minClicks}
            onChange={(e) => setMinClicks(Number(e.target.value))}
            className="w-24 accent-blue-500"
          />
          <span className="text-xs text-white/60 tabular-nums w-4">{minClicks}</span>
        </div>
        <span className="text-xs text-white/30">{sorted.length} terms</span>
      </div>

      {loading ? (
        <LoadingSkeleton variant="table-row" count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl overflow-hidden">
        <DataTable
          columns={columns}
          data={sorted}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
          getRowKey={(r) => r.id || r.search_term}
          expandedRow={(r) => (
            <div className="max-w-lg space-y-2">
              <p className="text-xs text-white/50">{r.reasoning || "No additional reasoning available."}</p>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div><span className="text-white/30">CTR:</span> <span>{fmtPercent(r.ctr)}</span></div>
                <div><span className="text-white/30">CVR:</span> <span>{fmtPercent(r.cvr)}</span></div>
                <div><span className="text-white/30">Negative:</span> <span>{r.negative_candidate ? "Yes" : "No"}</span></div>
              </div>
            </div>
          )}
        />
        </div>
      )}
    </div>
  );
}
