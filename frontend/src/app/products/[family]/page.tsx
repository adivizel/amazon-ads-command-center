"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchApi, fmtCurrency, fmtNumber, cpaColorClass } from "@/lib/api";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  ReferenceLine,
} from "recharts";
import { ChevronRight } from "lucide-react";

interface Campaign {
  campaign_id: string;
  campaign_name: string;
  campaign_type: string;
  match_type: string;
  daily_budget: number;
  spend_1d: number;
  orders_1d: number;
  cpa_1d: number;
  cpa_7d: number;
  budget_utilization: number;
  health: string;
  recommendations_count: number;
  status: string;
}

interface Recommendation {
  id: string;
  keyword: string;
  campaign: string;
  action: string;
  severity: string;
  reason: string;
  current_bid: number;
  recommended_bid: number;
  bid_change: number;
  confidence?: number;
}

interface DailyData {
  date: string;
  spend: number;
  sales: number;
  orders: number;
  cpa: number;
}

interface ProductData {
  product: {
    name: string;
    target_cpa: number;
    health: string;
  };
  kpis: {
    spend_1d: number;
    spend_7d: number;
    spend_30d: number;
    orders_1d: number;
    orders_7d: number;
    orders_30d: number;
    cpa_1d: number;
    cpa_7d: number;
    cpa_30d: number;
  };
  campaigns: Campaign[];
  recommendations: Recommendation[];
  daily_performance: DailyData[];
}

const healthColors: Record<string, string> = {
  critical: "bg-red-500",
  warning: "bg-amber-400",
  healthy: "bg-emerald-500",
};

const healthBadgeStyles: Record<string, string> = {
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  healthy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

const campaignTypeStyles: Record<string, string> = {
  SP: "bg-purple/10 text-purple border-purple/20",
  SB: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  SBV: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  SD: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

const severityStyles: Record<string, string> = {
  critical: "bg-red-500/10 text-red-400",
  high: "bg-orange-500/10 text-orange-400",
  medium: "bg-amber-500/10 text-amber-400",
  low: "bg-blue-500/10 text-blue-400",
};

export default function ProductDetailPage() {
  const params = useParams();
  const family = decodeURIComponent(params.family as string);
  const [data, setData] = useState<ProductData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<ProductData>(`/api/products/${encodeURIComponent(family)}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [family]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-400 text-sm">Failed to load product: {error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-5">
        <div className="h-4 w-48 bg-secondary rounded animate-pulse" />
        <div className="h-8 w-64 bg-secondary rounded animate-pulse" />
        <div className="h-32 bg-secondary rounded-lg animate-pulse" />
        <div className="h-64 bg-secondary rounded-lg animate-pulse" />
      </div>
    );
  }

  const { product, kpis, campaigns, recommendations, daily_performance } = data;

  // Sort campaigns: worst CPA relative to target first
  const sortedCampaigns = [...campaigns].sort((a, b) => {
    const aRatio = a.orders_1d > 0 ? a.cpa_1d / product.target_cpa : 0;
    const bRatio = b.orders_1d > 0 ? b.cpa_1d / product.target_cpa : 0;
    return bRatio - aRatio;
  });

  const periods = [
    { key: "1d", label: "Yesterday" },
    { key: "7d", label: "7 Days" },
    { key: "30d", label: "30 Days" },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          Portfolio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-foreground font-medium">{product.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
        <span className={`inline-block w-2.5 h-2.5 rounded-full ${healthColors[product.health] || "bg-slate-500"}`} />
        <Badge variant="outline" className={`text-xs ${healthBadgeStyles[product.health] || ""}`}>
          {product.health}
        </Badge>
        <span className="text-sm text-muted-foreground ml-auto">
          Target CPA: <span className="text-foreground font-semibold">{fmtCurrency(product.target_cpa)}</span>
        </span>
      </div>

      {/* KPI Grid Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-3 text-[11px] text-muted-foreground uppercase tracking-wider font-medium w-28" />
              {periods.map((p) => (
                <th key={p.key} className="text-right px-4 py-3 text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  {p.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 text-muted-foreground font-medium text-xs">Spend</td>
              {periods.map((p) => (
                <td key={p.key} className="text-right px-4 py-3 font-semibold tabular-nums">
                  {fmtCurrency(kpis[`spend_${p.key}` as keyof typeof kpis] as number)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 text-muted-foreground font-medium text-xs">Orders</td>
              {periods.map((p) => (
                <td key={p.key} className="text-right px-4 py-3 font-semibold tabular-nums">
                  {fmtNumber(kpis[`orders_${p.key}` as keyof typeof kpis] as number)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-muted-foreground font-medium text-xs">CPA</td>
              {periods.map((p) => {
                const cpa = kpis[`cpa_${p.key}` as keyof typeof kpis] as number;
                return (
                  <td key={p.key} className={`text-right px-4 py-3 font-bold tabular-nums ${
                    cpa <= product.target_cpa ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {fmtCurrency(cpa)}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="campaigns">Campaigns ({campaigns.length})</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations ({recommendations.length})</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-2">
          {sortedCampaigns.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No campaigns found.</div>
          ) : (
            sortedCampaigns.map((c) => (
              <Link key={c.campaign_id} href={`/campaigns/${c.campaign_id}`}>
                <div className="bg-card border border-border rounded-lg p-4 hover:bg-accent/50 hover:border-primary/30 transition-all cursor-pointer group mb-2">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${healthColors[c.health] || "bg-slate-500"}`} />
                      <span className="font-semibold text-sm group-hover:text-primary transition-colors">
                        {c.campaign_name}
                      </span>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
                        campaignTypeStyles[c.campaign_type] || "bg-secondary text-muted-foreground border-border"
                      }`}>
                        {c.campaign_type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {c.recommendations_count > 0 && (
                        <span className="text-[10px] font-medium text-purple bg-purple/10 px-1.5 py-0.5 rounded">
                          {c.recommendations_count} recs
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground text-[11px]">Spend</span>
                      <p className="font-semibold tabular-nums">{fmtCurrency(c.spend_1d)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[11px]">Orders</span>
                      <p className="font-semibold tabular-nums">{fmtNumber(c.orders_1d)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[11px]">CPA</span>
                      <p className={`font-semibold tabular-nums ${cpaColorClass(c.cpa_1d, product.target_cpa)}`}>
                        {fmtCurrency(c.cpa_1d)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[11px]">Budget</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              c.budget_utilization > 1 ? "bg-red-500" : c.budget_utilization > 0.85 ? "bg-amber-400" : "bg-emerald-500"
                            }`}
                            style={{ width: `${Math.min(c.budget_utilization * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          {(c.budget_utilization * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations">
          {recommendations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No recommendations.</div>
          ) : (
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-[11px] uppercase tracking-wider">Severity</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider">Keyword</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider">Campaign</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider">Action</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-right">Current Bid</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-right">Suggested</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-right">Confidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recommendations.map((r) => (
                    <TableRow key={r.id} className="border-border/50 hover:bg-accent/30">
                      <TableCell>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          severityStyles[r.severity] || "bg-secondary text-muted-foreground"
                        }`}>
                          {r.severity}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{r.keyword}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.campaign}</TableCell>
                      <TableCell>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-secondary text-foreground">
                          {r.action}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums">{fmtCurrency(r.current_bid)}</TableCell>
                      <TableCell className="text-right text-sm tabular-nums">
                        {r.recommended_bid ? (
                          <span className={r.bid_change < 0 ? "text-emerald-400" : "text-red-400"}>
                            {fmtCurrency(r.recommended_bid)}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                        {r.confidence !== undefined ? `${(r.confidence * 100).toFixed(0)}%` : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          {daily_performance.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No performance data available.</div>
          ) : (
            <>
              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Spend vs Sales (30d)
                </h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={daily_performance}>
                    <defs>
                      <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6C5CE7" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#6C5CE7" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00D26A" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#00D26A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="hsl(230 10% 15%)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: "#64748B", fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                    <YAxis tick={{ fill: "#64748B", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(230 15% 8%)",
                        border: "1px solid hsl(230 10% 15%)",
                        borderRadius: 8,
                        color: "#e2e8f0",
                        fontSize: 12,
                      }}
                    />
                    <Area type="monotone" dataKey="spend" stroke="#6C5CE7" fill="url(#spendGrad)" strokeWidth={2} name="Spend" />
                    <Area type="monotone" dataKey="sales" stroke="#00D26A" fill="url(#salesGrad)" strokeWidth={2} name="Sales" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card border border-border rounded-lg p-5">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  CPA Trend (30d)
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={daily_performance}>
                    <CartesianGrid stroke="hsl(230 10% 15%)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fill: "#64748B", fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                    <YAxis tick={{ fill: "#64748B", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(230 15% 8%)",
                        border: "1px solid hsl(230 10% 15%)",
                        borderRadius: 8,
                        color: "#e2e8f0",
                        fontSize: 12,
                      }}
                    />
                    <ReferenceLine
                      y={product.target_cpa}
                      stroke="#FBBF24"
                      strokeDasharray="5 5"
                      label={{ value: "Target", fill: "#FBBF24", fontSize: 10 }}
                    />
                    <Line type="monotone" dataKey="cpa" stroke="#6C5CE7" dot={false} strokeWidth={2} name="CPA" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
