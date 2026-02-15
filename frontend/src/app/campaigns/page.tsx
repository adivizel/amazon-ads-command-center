"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent, fmtRoas } from "@/lib/api";
import { DataTable, Column } from "@/components/data-table";
import { Breadcrumb } from "@/components/breadcrumb";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";

interface Campaign {
  campaign_id: string;
  campaign_name: string;
  campaign_type: string;
  product_family: string;
  match_type: string;
  spend: number;
  clicks: number;
  impressions: number;
  orders: number;
  sales: number;
  acos: number;
  roas: number;
  ctr: number;
  cvr: number;
  cpc: number;
  daily_budget: number;
  status: string;
}

const campaignTypes = ["All", "SP", "SB", "SD"];
const statuses = ["All", "Active", "Paused"];
const ACOS_TARGET = 25;

const typeStyles: Record<string, string> = {
  SP: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  SB: "bg-purple-500/15 text-purple-400 border-purple-500/20",
  SD: "bg-amber-500/15 text-amber-400 border-amber-500/20",
};

function CampaignsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const f = useFilters();
  const [data, setData] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [productFamilyFilter, setProductFamilyFilter] = useState("All");

  const urlPortfolio = searchParams.get("portfolio");
  const urlProductFamily = searchParams.get("product_family");
  useEffect(() => {
    if (urlPortfolio && urlPortfolio !== f.portfolio) {
      f.setPortfolio(urlPortfolio);
    }
    if (urlProductFamily) {
      setProductFamilyFilter(urlProductFamily);
    }
  }, [urlPortfolio, urlProductFamily]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
      sort_by: sortKey,
      sort_dir: sortDir,
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    setError(null);
    fetchApi<Campaign[]>(`/api/v1/campaigns?${params}`)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load campaigns"))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, sortKey, sortDir]);

  const productFamilies = useMemo(() => {
    const families = new Set(data.map(r => r.product_family).filter(Boolean));
    return ["All", ...Array.from(families).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    let rows = data;
    if (typeFilter !== "All") rows = rows.filter(r => r.campaign_type === typeFilter);
    if (statusFilter !== "All") rows = rows.filter(r => r.status?.toLowerCase() === statusFilter.toLowerCase());
    if (productFamilyFilter !== "All") rows = rows.filter(r => r.product_family === productFamilyFilter);
    return rows;
  }, [data, typeFilter, statusFilter, productFamilyFilter]);

  const columns: Column<Campaign>[] = [
    {
      key: "campaign_name", label: "Campaign", sortable: true,
      render: (r) => (
        <div className="max-w-[280px]">
          <span className="font-medium text-white text-[13px] truncate block">{r.campaign_name}</span>
        </div>
      ),
    },
    {
      key: "campaign_type", label: "Type", sortable: true,
      render: (r) => (
        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg border ${typeStyles[r.campaign_type] || "bg-white/10 text-white/50 border-white/10"}`}>
          {r.campaign_type}
        </span>
      ),
    },
    {
      key: "product_family", label: "Portfolio", sortable: true,
      render: (r) => <span className="text-white/40 text-[13px]">{r.product_family}</span>,
    },
    {
      key: "spend", label: "Spend", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/80">{fmtCurrency(r.spend)}</span>,
    },
    {
      key: "clicks", label: "Clicks", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/50">{fmtNumber(r.clicks)}</span>,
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
      key: "roas", label: "ROAS", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtRoas(r.roas)}</span>,
    },
    {
      key: "ctr", label: "CTR", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/40">{fmtPercent(r.ctr)}</span>,
    },
    {
      key: "cvr", label: "CVR", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/40">{fmtPercent(r.cvr)}</span>,
    },
    {
      key: "cpc", label: "CPC", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/40">{fmtCurrency(r.cpc)}</span>,
    },
    {
      key: "daily_budget", label: "Budget", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/30">{fmtCurrency(r.daily_budget)}</span>,
    },
    {
      key: "status", label: "Status", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${r.status?.toLowerCase() === "active" ? "bg-emerald-400" : "bg-white/20"}`} />
          <span className={`text-[11px] font-medium ${r.status?.toLowerCase() === "active" ? "text-emerald-400/80" : "text-white/30"}`}>
            {r.status}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
      </div>

      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Portfolio", href: "/" },
          ...(f.portfolio !== "All"
            ? [{ label: f.portfolio, href: `/products/${encodeURIComponent(f.portfolio)}` }]
            : []),
          { label: "Campaigns" },
        ]}
      />

      {/* Filter Bar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Product Family Filter */}
        <select
          value={productFamilyFilter}
          onChange={(e) => setProductFamilyFilter(e.target.value)}
          className="px-3 py-1.5 text-[11px] font-medium rounded-xl bg-white/[0.03] border border-white/[0.08] text-white/70 appearance-none cursor-pointer hover:bg-white/[0.06] transition-all"
        >
          {productFamilies.map(pf => (
            <option key={pf} value={pf} className="bg-[#08080d]">
              {pf === "All" ? "All Portfolios" : pf}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1">
          {campaignTypes.map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
                typeFilter === t
                  ? "bg-white/[0.08] text-white shadow-sm"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              {t === "All" ? "All Types" : t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1">
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
                statusFilter === s
                  ? "bg-white/[0.08] text-white shadow-sm"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
          <span className="text-[11px] text-white/30">Showing</span>
          <span className="text-[11px] font-bold text-white/70 tabular-nums">{filtered.length}</span>
          <span className="text-[11px] text-white/30">campaigns</span>
        </div>
      </div>

      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
          onRowClick={(row) => router.push(`/campaigns/${row.campaign_id}`)}
          getRowKey={(r) => r.campaign_id}
        />
      )}
    </div>
  );
}

export default function CampaignsPage() {
  return <ErrorBoundary><Suspense fallback={<PageSkeleton />}><CampaignsInner /></Suspense></ErrorBoundary>;
}
