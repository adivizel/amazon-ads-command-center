"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent, fmtRoas } from "@/lib/api";
import { DataTable, Column } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { KpiCard } from "@/components/kpi-card";

interface Campaign {
  id: string;
  name: string;
  type: string;
  portfolio: string;
  spend: number;
  clicks: number;
  orders: number;
  sales: number;
  acos: number;
  roas: number;
  ctr: number;
  cvr: number;
  cpc: number;
  budget: number;
  status: string;
  orders_7d?: number;
}

const portfolios = ["All", "OKB", "2 Pack", "Elbow Brace", "Wrist Brace", "Eye Mask"];
const campaignTypes = ["All", "SP", "SB", "SD"];
const statuses = ["All", "Active", "Paused"];
const ACOS_TARGET = 25;

import { Suspense } from "react";

function CampaignsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const f = useFilters();
  const [data, setData] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Sync portfolio from URL param
  const urlPortfolio = searchParams.get("portfolio");
  useEffect(() => {
    if (urlPortfolio && urlPortfolio !== f.portfolio) {
      f.setPortfolio(urlPortfolio);
    }
  }, [urlPortfolio]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
      sort_by: sortKey,
      sort_dir: sortDir,
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<Campaign[]>(`/api/v1/campaigns?${params}`)
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, sortKey, sortDir]);

  const filtered = useMemo(() => {
    let rows = data;
    if (typeFilter !== "All") rows = rows.filter(r => r.type === typeFilter);
    if (statusFilter !== "All") rows = rows.filter(r => r.status?.toLowerCase() === statusFilter.toLowerCase());
    return rows;
  }, [data, typeFilter, statusFilter]);

  const columns: Column<Campaign>[] = [
    {
      key: "name", label: "Campaign", sortable: true,
      render: (r) => (
        <div className="max-w-[280px]">
          <span className="font-medium text-white text-xs truncate block">{r.name}</span>
        </div>
      ),
    },
    {
      key: "type", label: "Type", sortable: true,
      render: (r) => (
        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
          r.type === "SP" ? "bg-blue-500/15 text-blue-400" :
          r.type === "SB" ? "bg-purple-500/15 text-purple-400" :
          "bg-amber-500/15 text-amber-400"
        }`}>{r.type}</span>
      ),
    },
    {
      key: "portfolio", label: "Portfolio", sortable: true,
      render: (r) => <span className="text-white/50 text-xs">{r.portfolio}</span>,
    },
    {
      key: "spend", label: "Spend", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.spend)}</span>,
    },
    {
      key: "clicks", label: "Clicks", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtNumber(r.clicks)}</span>,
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
        <span className={`tabular-nums px-2 py-0.5 rounded text-xs font-semibold ${
          r.acos <= ACOS_TARGET ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
        }`}>{fmtPercent(r.acos)}</span>
      ),
    },
    {
      key: "roas", label: "ROAS", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtRoas(r.roas)}</span>,
    },
    {
      key: "ctr", label: "CTR", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/50">{fmtPercent(r.ctr)}</span>,
    },
    {
      key: "cvr", label: "CVR", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/50">{fmtPercent(r.cvr)}</span>,
    },
    {
      key: "cpc", label: "CPC", sortable: true, align: "right", defaultHidden: true,
      render: (r) => <span className="tabular-nums text-white/50">{fmtCurrency(r.cpc)}</span>,
    },
    {
      key: "budget", label: "Budget", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/40">{fmtCurrency(r.budget)}</span>,
    },
    {
      key: "status", label: "Status", sortable: true,
      render: (r) => (
        <span className={`text-[10px] font-medium uppercase ${
          r.status?.toLowerCase() === "active" ? "text-emerald-400" : "text-white/30"
        }`}>{r.status}</span>
      ),
    },
  ];

  // Compute KPI totals
  const totals = useMemo(() => {
    const spend = filtered.reduce((s, r) => s + r.spend, 0);
    const sales = filtered.reduce((s, r) => s + r.sales, 0);
    const orders = filtered.reduce((s, r) => s + r.orders, 0);
    const clicks = filtered.reduce((s, r) => s + r.clicks, 0);
    const acos = sales > 0 ? (spend / sales) * 100 : 0;
    const roas = spend > 0 ? sales / spend : 0;
    return { spend, sales, orders, clicks, acos, roas };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaigns"
        subtitle={`${filtered.length} campaigns across all portfolios`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Campaigns" },
        ]}
      />

      {/* KPI Cards */}
      {loading ? (
        <LoadingSkeleton variant="card" count={4} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Total Spend" value={fmtCurrency(totals.spend)} />
          <KpiCard label="Total Sales" value={fmtCurrency(totals.sales)} />
          <KpiCard label="Orders" value={fmtNumber(totals.orders)} />
          <KpiCard label="ACoS" value={fmtPercent(totals.acos)} change={totals.acos <= ACOS_TARGET ? -1 : 1} invertChange />
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
        >
          {campaignTypes.map(t => <option key={t} value={t} className="bg-[#0c0c14]">{t === "All" ? "All Types" : t}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
        >
          {statuses.map(s => <option key={s} value={s} className="bg-[#0c0c14]">{s === "All" ? "All Statuses" : s}</option>)}
        </select>
        <span className="text-xs text-white/30">{filtered.length} campaigns</span>
      </div>

      {loading ? (
        <LoadingSkeleton variant="table-row" count={8} />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
          onRowClick={(row) => router.push(`/campaigns/${row.id}`)}
          rowClassName={(r) => r.orders_7d === 0 ? "bg-red-500/[0.03]" : ""}
          getRowKey={(r) => r.id}
        />
      )}
    </div>
  );
}

export default function CampaignsPage() {
  return <Suspense fallback={<div className="h-96 bg-white/[0.03] rounded-xl animate-pulse" />}><CampaignsInner /></Suspense>;
}
