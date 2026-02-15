"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Breadcrumb } from "@/components/breadcrumb";
import { HealthDot } from "@/components/health-dot";
import { CampaignTypeBadge } from "@/components/campaign-type-badge";
import { SeverityBadge } from "@/components/severity-badge";
import {
  fetchApi,
  fmtCurrency,
  fmtNumber,
  fmtPercent,
  cpaColorClass,
} from "@/lib/api";

/* ── types ─────────────────────────────────────────────── */

interface Keyword {
  keyword: string;
  match_type: string;
  bid: number;
  impressions_7d: number;
  clicks_7d: number;
  spend_7d: number;
  orders_7d: number;
  cpa_7d: number;
  acos_7d: number;
  top_of_search_pct: number;
  recommendation: {
    id: string;
    action: string;
    severity: string;
    reason: string;
    current_bid: number;
    recommended_bid: number;
    bid_change: number;
  } | null;
  health: string;
}

interface CampaignData {
  campaign: {
    campaign_id: string;
    campaign_name: string;
    campaign_type: string;
    match_type: string;
    product_family: string;
    daily_budget: number;
    status: string;
    health: string;
    target_cpa: number;
    target_acos: number;
  };
  kpis: {
    spend_1d: number;
    spend_7d: number;
    spend_30d: number;
    clicks_1d: number;
    clicks_7d: number;
    clicks_30d: number;
    orders_1d: number;
    orders_7d: number;
    orders_30d: number;
    cpa_1d: number;
    cpa_7d: number;
    cpa_30d: number;
    acos_1d: number;
    acos_7d: number;
    acos_30d: number;
  };
  budget: {
    daily_budget: number;
    spend_today: number;
    utilization: number;
    recommendation: string | null;
    recommended_budget: number | null;
    reason: string;
  };
  keywords: Keyword[];
  daily_performance: { date: string; spend: number; orders: number }[];
}

/* ── skeleton ──────────────────────────────────────────── */

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-secondary ${className}`}
    />
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      {/* breadcrumb */}
      <Skeleton className="h-4 w-64" />
      {/* header */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-6 w-12 rounded-full" />
      </div>
      {/* KPI grid */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 16 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </div>
      </div>
      {/* budget */}
      <Skeleton className="h-28 w-full rounded-xl" />
      {/* table */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}

/* ── helpers ───────────────────────────────────────────── */

const sevOrder: Record<string, number> = {
  critical: 0,
  warning: 1,
  info: 2,
};

function budgetBarColor(util: number): string {
  if (util > 0.95) return "bg-danger";
  if (util > 0.8) return "bg-warning";
  return "bg-success";
}

function budgetTextColor(util: number): string {
  if (util > 0.95) return "text-red-400";
  if (util > 0.8) return "text-amber-400";
  return "text-emerald-400";
}

/* ── page ──────────────────────────────────────────────── */

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.id as string;
  const [data, setData] = useState<CampaignData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<CampaignData>(`/api/campaigns/${campaignId}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [campaignId]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-red-400 font-medium">Failed to load campaign</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) return <LoadingSkeleton />;

  const { campaign, kpis, budget, keywords } = data;
  const targetCpa = campaign.target_cpa ?? 10;

  const sortedKeywords = [...keywords].sort((a, b) => {
    const aSev = a.recommendation ? (sevOrder[a.recommendation.severity] ?? 3) : 3;
    const bSev = b.recommendation ? (sevOrder[b.recommendation.severity] ?? 3) : 3;
    if (aSev !== bSev) return aSev - bSev;
    return b.spend_7d - a.spend_7d;
  });

  /* KPI data – safely handle missing keys */
  const kpiVal = (key: string) => (kpis as Record<string, number>)[key] ?? null;

  const kpiRows = [
    { label: "Spend", k: "spend", fmt: fmtCurrency },
    { label: "Clicks", k: "clicks", fmt: fmtNumber },
    { label: "Orders", k: "orders", fmt: fmtNumber },
    {
      label: "CPA",
      k: "cpa",
      fmt: fmtCurrency,
      color: (v: number | null) =>
        v !== null ? cpaColorClass(v, targetCpa) : "",
    },
    {
      label: "ACoS",
      k: "acos",
      fmt: (v: number | null | undefined) =>
        v !== null && v !== undefined ? `${(v * 100).toFixed(1)}%` : fmtPercent(v),
    },
  ];

  const periods = [
    { key: "1d", label: "Yesterday" },
    { key: "7d", label: "7 Days" },
    { key: "30d", label: "30 Days" },
  ];

  const util = budget.utilization ?? 0;
  const utilPct = Math.min(util * 100, 100);

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Portfolio", href: "/" },
          {
            label: campaign.product_family,
            href: `/products/${encodeURIComponent(campaign.product_family)}`,
          },
          { label: campaign.campaign_name },
        ]}
      />

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">{campaign.campaign_name}</h1>
        <CampaignTypeBadge type={campaign.campaign_type} />
        {campaign.match_type && campaign.match_type !== "auto" && (
          <Badge
            variant="outline"
            className="text-xs text-muted-foreground capitalize"
          >
            {campaign.match_type}
          </Badge>
        )}
        <HealthDot health={campaign.health} />
      </div>

      {/* KPI Grid */}
      <Card className="bg-card border border-border rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-muted-foreground font-medium px-6 py-3 w-32">
                  Metric
                </th>
                {periods.map((p) => (
                  <th
                    key={p.key}
                    className="text-right text-muted-foreground font-medium px-6 py-3"
                  >
                    {p.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kpiRows.map((row) => (
                <tr key={row.k} className="border-b border-border last:border-0">
                  <td className="px-6 py-3 text-muted-foreground font-medium">
                    {row.label}
                  </td>
                  {periods.map((p) => {
                    const val = kpiVal(`${row.k}_${p.key}`);
                    const colorCls =
                      row.color && val !== null ? row.color(val) : "";
                    return (
                      <td
                        key={p.key}
                        className={`px-6 py-3 text-right tabular-nums font-semibold ${colorCls}`}
                      >
                        {val !== null ? row.fmt(val) : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Budget Card */}
      <Card className="bg-card border border-border rounded-xl">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold mb-4">Budget</h3>
          <div className="flex items-center gap-6 mb-4 flex-wrap">
            <div>
              <p className="text-xs text-muted-foreground">Daily Budget</p>
              <p className="text-xl font-bold tabular-nums">
                {fmtCurrency(budget.daily_budget)}
              </p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div>
              <p className="text-xs text-muted-foreground">Today&apos;s Spend</p>
              <p className="text-xl font-bold tabular-nums">
                {fmtCurrency(budget.spend_today)}
              </p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div>
              <p className="text-xs text-muted-foreground">Utilization</p>
              <p
                className={`text-xl font-bold tabular-nums ${budgetTextColor(util)}`}
              >
                {(util * 100).toFixed(0)}%
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${budgetBarColor(util)}`}
              style={{ width: `${utilPct}%` }}
            />
          </div>

          {/* Budget recommendation */}
          {budget.recommendation && budget.recommended_budget && (
            <div className="mt-4 p-4 bg-purple/10 border border-purple/20 rounded-lg">
              <p className="text-sm font-medium text-purple">
                📌 Recommendation:{" "}
                {budget.recommendation === "BUDGET_INCREASE"
                  ? "Increase"
                  : "Decrease"}{" "}
                budget to {fmtCurrency(budget.recommended_budget)}
              </p>
              {budget.reason && (
                <p className="text-xs text-muted-foreground mt-1">
                  {budget.reason}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Keywords Table */}
      <Card className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold">
            Keywords ({keywords.length})
          </h3>
        </div>

        {keywords.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No keywords found for this campaign.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Keyword</TableHead>
                <TableHead>Match</TableHead>
                <TableHead className="text-right">Bid</TableHead>
                <TableHead className="text-right">Clicks (7d)</TableHead>
                <TableHead className="text-right">Spend (7d)</TableHead>
                <TableHead className="text-right">Orders (7d)</TableHead>
                <TableHead className="text-right">CPA (7d)</TableHead>
                <TableHead className="text-right">ACoS (7d)</TableHead>
                <TableHead className="text-right">ToS</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedKeywords.map((kw) => {
                const rec = kw.recommendation;
                return (
                  <TableRow
                    key={kw.keyword}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() =>
                      router.push(
                        `/keywords/${campaignId}/${encodeURIComponent(kw.keyword)}`
                      )
                    }
                  >
                    <TableCell className="font-medium text-sm max-w-[200px] truncate">
                      {kw.keyword}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground capitalize">
                      {kw.match_type}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {rec ? (
                        <span>
                          <span className="text-muted-foreground line-through mr-1">
                            {fmtCurrency(rec.current_bid)}
                          </span>
                          <span className="text-purple font-medium">
                            {fmtCurrency(rec.recommended_bid)}
                          </span>
                        </span>
                      ) : (
                        fmtCurrency(kw.bid)
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtNumber(kw.clicks_7d)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtCurrency(kw.spend_7d)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtNumber(kw.orders_7d)}
                    </TableCell>
                    <TableCell
                      className={`text-right tabular-nums font-medium ${
                        kw.cpa_7d ? cpaColorClass(kw.cpa_7d, targetCpa) : ""
                      }`}
                    >
                      {kw.cpa_7d ? fmtCurrency(kw.cpa_7d) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {kw.acos_7d
                        ? `${(kw.acos_7d * 100).toFixed(1)}%`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs">
                      {fmtPercent(kw.top_of_search_pct)}
                    </TableCell>
                    <TableCell>
                      {rec ? (
                        <SeverityBadge severity={rec.severity} />
                      ) : (
                        <span className="text-xs text-emerald-400 font-medium">
                          ✓ Stable
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
