"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent, fmtRoas } from "@/lib/api";
import { KpiCard } from "@/components/kpi-card";
import { DataTable, Column } from "@/components/data-table";
import { Lightbulb } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";

interface PortfolioSummary {
  portfolios: Array<{
    portfolio: string;
    spend: number;
    sales: number;
    orders: number;
    acos: number;
    roas: number;
    ctr: number;
    cvr: number;
    cpc: number;
  }>;
  totals: {
    spend: number;
    sales: number;
    orders: number;
    acos: number;
    roas: number;
    cvr: number;
  };
  compare?: {
    spend: number;
    sales: number;
    orders: number;
    acos: number;
    roas: number;
    cvr: number;
  };
}

interface Recommendation {
  id: string;
  type: string;
  level: string;
  priority: string;
  target: string;
  campaign: string;
  reason: string;
  suggested_action: string;
}

export default function PortfolioPage() {
  const router = useRouter();
  const f = useFilters();
  const [data, setData] = useState<PortfolioSummary | null>(null);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
    });
    if (f.compareEnabled) {
      params.set("compare_start", f.compareStart);
      params.set("compare_end", f.compareEnd);
    }
    fetchApi<PortfolioSummary>(`/api/v1/portfolios/summary?${params}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));

    fetchApi<Recommendation[]>("/api/v1/recommendations?limit=5")
      .then(setRecs)
      .catch(() => setRecs([]));
  }, [f.startDate, f.endDate, f.compareStart, f.compareEnd, f.compareEnabled]);

  const pctChange = (current: number, previous: number | undefined) => {
    if (!previous || previous === 0) return null;
    return ((current - previous) / previous) * 100;
  };

  const sortedPortfolios = useMemo(() => {
    if (!data) return [];
    const filtered = f.portfolio === "All" ? data.portfolios : data.portfolios.filter(p => p.portfolio === f.portfolio);
    return [...filtered].sort((a, b) => {
      const av = (a as unknown as Record<string, number>)[sortKey] ?? 0;
      const bv = (b as unknown as Record<string, number>)[sortKey] ?? 0;
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir, f.portfolio]);

  const ACOS_TARGET = 25;

  const columns: Column<(typeof sortedPortfolios)[0]>[] = [
    {
      key: "portfolio", label: "Portfolio", sortable: true,
      render: (r) => <span className="font-medium text-white">{r.portfolio}</span>,
    },
    {
      key: "spend", label: "Spend", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.spend)}</span>,
    },
    {
      key: "sales", label: "Sales", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.sales)}</span>,
    },
    {
      key: "orders", label: "Orders", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtNumber(r.orders)}</span>,
    },
    {
      key: "acos", label: "ACoS", sortable: true, align: "right",
      render: (r) => (
        <span className={`tabular-nums px-2 py-0.5 rounded text-xs font-semibold ${
          r.acos <= ACOS_TARGET ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
        }`}>
          {fmtPercent(r.acos)}
        </span>
      ),
    },
    {
      key: "roas", label: "ROAS", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums">{fmtRoas(r.roas)}</span>,
    },
    {
      key: "ctr", label: "CTR", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtPercent(r.ctr)}</span>,
    },
    {
      key: "cvr", label: "CVR", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtPercent(r.cvr)}</span>,
    },
    {
      key: "cpc", label: "CPC", sortable: true, align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtCurrency(r.cpc)}</span>,
    },
  ];

  const priorityColor: Record<string, string> = {
    high: "bg-red-500/15 text-red-400",
    medium: "bg-amber-500/15 text-amber-400",
    low: "bg-blue-500/15 text-blue-400",
  };

  const typeIcon: Record<string, string> = {
    reduce_bid: "⬇️",
    increase_bid: "⬆️",
    pause: "⏸",
    add_negative: "🚫",
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          subtitle="Overview of your Amazon Ads performance"
          breadcrumbs={[{ label: "Home" }]}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          <LoadingSkeleton variant="card" count={6} className="contents" />
        </div>
        <LoadingSkeleton variant="table-row" count={8} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your Amazon Ads performance"
        breadcrumbs={[{ label: "Home" }]}
      />

      {/* KPI Cards */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          <KpiCard
            label="Total Spend"
            value={fmtCurrency(data.totals.spend)}
            change={pctChange(data.totals.spend, data.compare?.spend)}
            invertChange
          />
          <KpiCard
            label="Total Sales"
            value={fmtCurrency(data.totals.sales)}
            change={pctChange(data.totals.sales, data.compare?.sales)}
          />
          <KpiCard
            label="Orders"
            value={fmtNumber(data.totals.orders)}
            change={pctChange(data.totals.orders, data.compare?.orders)}
          />
          <KpiCard
            label="ACoS"
            value={fmtPercent(data.totals.acos)}
            change={pctChange(data.totals.acos, data.compare?.acos)}
            invertChange
          />
          <KpiCard
            label="ROAS"
            value={fmtRoas(data.totals.roas)}
            change={pctChange(data.totals.roas, data.compare?.roas)}
          />
          <KpiCard
            label="CVR"
            value={fmtPercent(data.totals.cvr)}
            change={pctChange(data.totals.cvr, data.compare?.cvr)}
          />
        </div>
      )}

      {/* Portfolio Table */}
      <DataTable
        columns={columns}
        data={sortedPortfolios}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
        onRowClick={(row) => {
          router.push(`/campaigns?portfolio=${encodeURIComponent(row.portfolio)}`);
        }}
        getRowKey={(r) => r.portfolio}
        emptyMessage="No portfolio data available"
      />

      {/* Recommendations Preview */}
      {recs.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            Top Recommendations
          </h2>
          <div className="space-y-2">
            {recs.slice(0, 5).map((rec, i) => (
              <div
                key={rec.id || i}
                className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.06] rounded-lg px-4 py-3 hover:bg-white/[0.05] transition-colors"
              >
                <span className="text-lg">{typeIcon[rec.type] || "💡"}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${priorityColor[rec.priority] || priorityColor.low}`}>
                      {rec.priority}
                    </span>
                    <span className="text-sm font-medium text-white truncate">{rec.target}</span>
                    <span className="text-xs text-white/30">in {rec.campaign}</span>
                  </div>
                  <p className="text-xs text-white/40 mt-0.5 truncate">{rec.reason}</p>
                </div>
                <span className="text-xs text-white/30 shrink-0">{rec.suggested_action}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
