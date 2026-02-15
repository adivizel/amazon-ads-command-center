"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent, fmtRoas } from "@/lib/api";
import { KpiCard } from "@/components/kpi-card";
import { DataTable, Column } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";

interface CampaignData {
  campaign: string;
  spend: number;
  sales: number;
  orders: number;
  acos: number;
  roas: number;
  ctr: number;
  cvr: number;
  cpc: number;
}

interface PortfolioDetail {
  campaigns: CampaignData[];
  totals: {
    spend: number;
    sales: number;
    orders: number;
    acos: number;
    roas: number;
    cvr: number;
  };
}

export default function PortfolioFamilyPage() {
  const params = useParams();
  const familyName = decodeURIComponent(params.family as string);
  const f = useFilters();
  const [data, setData] = useState<PortfolioDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Portfolios", href: "/" },
    { label: familyName },
  ];

  useEffect(() => {
    setLoading(true);
    const qp = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
      portfolio: familyName,
    });
    fetchApi<PortfolioDetail>(`/api/v1/portfolios/detail?${qp}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, familyName]);

  const sortedCampaigns = useMemo(() => {
    if (!data) return [];
    return [...data.campaigns].sort((a, b) => {
      const av = (a as unknown as Record<string, number>)[sortKey] ?? 0;
      const bv = (b as unknown as Record<string, number>)[sortKey] ?? 0;
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir]);

  const columns: Column<CampaignData>[] = [
    { key: "campaign", label: "Campaign", sortable: true, render: (r) => <span className="font-medium text-white">{r.campaign}</span> },
    { key: "spend", label: "Spend", sortable: true, align: "right", render: (r) => <span className="tabular-nums">{fmtCurrency(r.spend)}</span> },
    { key: "sales", label: "Sales", sortable: true, align: "right", render: (r) => <span className="tabular-nums">{fmtCurrency(r.sales)}</span> },
    { key: "orders", label: "Orders", sortable: true, align: "right", render: (r) => <span className="tabular-nums">{fmtNumber(r.orders)}</span> },
    { key: "acos", label: "ACoS", sortable: true, align: "right", render: (r) => <span className="tabular-nums">{fmtPercent(r.acos)}</span> },
    { key: "roas", label: "ROAS", sortable: true, align: "right", render: (r) => <span className="tabular-nums">{fmtRoas(r.roas)}</span> },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={familyName} subtitle={`Portfolio performance for ${familyName}`} breadcrumbs={breadcrumbs} />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          <LoadingSkeleton variant="card" count={6} className="contents" />
        </div>
        <LoadingSkeleton variant="table-row" count={8} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={familyName} subtitle={`Portfolio performance for ${familyName}`} breadcrumbs={breadcrumbs} />

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          <KpiCard label="Spend" value={fmtCurrency(data.totals.spend)} invertChange />
          <KpiCard label="Sales" value={fmtCurrency(data.totals.sales)} />
          <KpiCard label="Orders" value={fmtNumber(data.totals.orders)} />
          <KpiCard label="ACoS" value={fmtPercent(data.totals.acos)} invertChange />
          <KpiCard label="ROAS" value={fmtRoas(data.totals.roas)} />
          <KpiCard label="CVR" value={fmtPercent(data.totals.cvr)} />
        </div>
      )}

      <DataTable
        columns={columns}
        data={sortedCampaigns}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
        getRowKey={(r) => r.campaign}
        emptyMessage="No campaign data available for this portfolio"
      />
    </div>
  );
}
