"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtNumber, fmtPercent, fmtRoas } from "@/lib/api";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { DataTable, Column } from "@/components/data-table";

const ACOS_TARGET = 25;

interface TargetingRow {
  id: string;
  keyword: string;
  match_type: string;
  campaign: string;
  campaign_id: string;
  bid: number;
  yesterday: { clicks: number; orders: number; spend: number; acos: number | null };
  days_7: { clicks: number; orders: number; spend: number; acos: number | null };
  days_30: { clicks: number; orders: number; spend: number; acos: number | null };
  lifetime: { clicks: number; orders: number; spend: number; acos: number | null };
}

interface CampaignInfo {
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
}

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const f = useFilters();
  const campaignId = params.id as string;

  const [campaign, setCampaign] = useState<CampaignInfo | null>(null);
  const [targets, setTargets] = useState<TargetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState("lifetime_spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setLoading(true);
    const qp = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
    });
    if (f.portfolio !== "All") qp.set("portfolio", f.portfolio);

    // Fetch campaign list to find this campaign's info
    const campaignPromise = fetchApi<CampaignInfo[]>(`/api/v1/campaigns?${qp}`)
      .then((list) => {
        const found = list.find((c) => c.id === campaignId);
        setCampaign(found || null);
        return found;
      })
      .catch(() => null);

    // Fetch targeting data for this campaign
    const targetPromise = fetchApi<TargetingRow[]>(
      `/api/v1/targeting?campaign_id=${campaignId}&${qp}`
    )
      .then(setTargets)
      .catch(() => setTargets([]));

    Promise.all([campaignPromise, targetPromise]).finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio, campaignId]);

  const campaignName = campaign?.name || "Campaign";

  const columns: Column<TargetingRow>[] = [
    {
      key: "keyword",
      label: "Keyword",
      sortable: true,
      render: (r) => (
        <div className="max-w-[240px]">
          <span className="font-medium text-white text-xs truncate block">{r.keyword}</span>
          <span className="text-[10px] text-gray-500">{r.match_type}</span>
        </div>
      ),
    },
    {
      key: "bid",
      label: "Bid",
      sortable: true,
      align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.bid)}</span>,
    },
    {
      key: "lifetime_clicks",
      label: "Clicks",
      sortable: true,
      align: "right",
      render: (r) => <span className="tabular-nums text-white/60">{fmtNumber(r.lifetime.clicks)}</span>,
    },
    {
      key: "lifetime_orders",
      label: "Orders",
      sortable: true,
      align: "right",
      render: (r) => <span className="tabular-nums">{fmtNumber(r.lifetime.orders)}</span>,
    },
    {
      key: "lifetime_spend",
      label: "Spend",
      sortable: true,
      align: "right",
      render: (r) => <span className="tabular-nums">{fmtCurrency(r.lifetime.spend)}</span>,
    },
    {
      key: "lifetime_acos",
      label: "ACoS",
      sortable: true,
      align: "right",
      render: (r) => {
        const acos = r.lifetime.acos;
        if (acos === null) return <span className="text-white/30">—</span>;
        return (
          <span className={`tabular-nums px-2 py-0.5 rounded text-xs font-semibold ${
            acos <= ACOS_TARGET ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
          }`}>{fmtPercent(acos)}</span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={loading ? "Loading..." : campaignName}
        subtitle={campaign ? `${campaign.type} · ${campaign.portfolio} · ${campaign.status}` : undefined}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Campaigns", href: "/campaigns" },
          { label: loading ? "..." : campaignName },
        ]}
      />

      {/* KPI Cards */}
      {loading ? (
        <LoadingSkeleton variant="card" count={4} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" />
      ) : campaign ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Spend" value={fmtCurrency(campaign.spend)} />
          <KpiCard label="Sales" value={fmtCurrency(campaign.sales)} />
          <KpiCard label="Orders" value={fmtNumber(campaign.orders)} />
          <KpiCard label="ACoS" value={fmtPercent(campaign.acos)} change={campaign.acos <= ACOS_TARGET ? -1 : 1} invertChange />
        </div>
      ) : null}

      {/* Targeting Table */}
      <div>
        <h2 className="text-white text-lg font-semibold mb-4">Targeting Keywords</h2>
        {loading ? (
          <LoadingSkeleton variant="table-row" count={6} />
        ) : (
          <DataTable
            columns={columns}
            data={targets}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={(key, dir) => { setSortKey(key); setSortDir(dir); }}
            getRowKey={(r) => r.id}
          />
        )}
      </div>
    </div>
  );
}
