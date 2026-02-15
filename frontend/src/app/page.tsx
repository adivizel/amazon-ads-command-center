"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchApi, fmtCurrency, fmtNumber, cpaColorClass } from "@/lib/api";
import { AlertTriangle, TrendingUp, TrendingDown, ChevronRight } from "lucide-react";
import { MorningBrief } from "@/components/morning-brief";
import { AnomalyAlerts } from "@/components/anomaly-alerts";
import { BudgetPacing } from "@/components/budget-pacing";
import { PerformanceChart } from "@/components/performance-chart";

interface Product {
  name: string;
  target_cpa: number;
  campaigns_count: number;
  spend_1d: number;
  orders_1d: number;
  cpa_1d: number;
  cpa_7d: number;
  cpa_30d: number;
  health: string;
  recommendations_count: number;
  critical_count: number;
}

interface PortfolioData {
  kpis: {
    total_spend_1d: number;
    total_orders_1d: number;
    overall_cpa_1d: number;
    overall_cpa_7d: number;
    active_campaigns: number;
    open_recommendations: number;
    critical_count: number;
  };
  products: Product[];
}

function healthBorderColor(health: string) {
  if (health === "critical") return "border-l-red-500";
  if (health === "warning") return "border-l-amber-400";
  return "border-l-emerald-500";
}

function healthDot(health: string) {
  const colors: Record<string, string> = {
    critical: "bg-red-500",
    warning: "bg-amber-400",
    healthy: "bg-emerald-500",
  };
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${colors[health] || "bg-slate-500"}`} />
  );
}

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [granularity, setGranularity] = useState<"daily" | "weekly">("daily");

  useEffect(() => {
    setData(null);
    fetchApi<PortfolioData>(`/api/portfolio?granularity=${granularity}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [granularity]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-400 text-sm">Failed to load portfolio: {error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-secondary rounded animate-pulse" />
        <div className="grid grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const { kpis, products } = data;

  // Estimate daily waste from critical products (spend of critical products with CPA > target)
  const criticalProducts = products.filter((p) => p.critical_count > 0);
  const estimatedWaste = criticalProducts.reduce((sum, p) => {
    if (p.cpa_1d > p.target_cpa && p.orders_1d > 0) {
      return sum + (p.cpa_1d - p.target_cpa) * p.orders_1d;
    }
    return sum;
  }, 0);
  const mostCritical = criticalProducts[0];

  const cpaTrend = kpis.overall_cpa_7d !== undefined
    ? kpis.overall_cpa_1d > kpis.overall_cpa_7d ? "up" : "down"
    : null;

  return (
    <div className="space-y-5">
      {/* Header + Granularity Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Portfolio Overview</h1>
          <p className="text-muted-foreground text-sm">
            {granularity === "daily" ? "Today's" : "This week's"} performance across all product families
          </p>
        </div>
        <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/[0.08] p-1 backdrop-blur-md">
          {(["daily", "weekly"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                granularity === g
                  ? "bg-gradient-to-r from-purple-600/80 to-blue-600/80 text-white shadow-lg shadow-purple-500/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {g === "daily" ? "Daily" : "Weekly"}
            </button>
          ))}
        </div>
      </div>

      {/* Morning Brief */}
      <MorningBrief />

      {/* Anomaly Alerts & Budget Pacing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnomalyAlerts />
        <BudgetPacing />
      </div>

      {/* Alert Banner */}
      {kpis.critical_count > 0 && mostCritical && (
        <Link href={`/products/${encodeURIComponent(mostCritical.name)}`}>
          <div className="rounded-lg bg-gradient-to-r from-red-950/60 via-purple-950/40 to-red-950/60 border border-red-500/20 px-4 py-3 flex items-center gap-3 hover:border-red-500/40 transition-all cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <span className="text-sm font-medium flex-1">
              <span className="text-red-400 font-bold">{kpis.critical_count}</span>{" "}
              critical actions need your attention
              {estimatedWaste > 0 && (
                <span className="text-muted-foreground"> · Est. <span className="text-red-400">{fmtCurrency(estimatedWaste)}</span> daily waste</span>
              )}
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
        </Link>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-5 gap-px bg-border rounded-lg overflow-hidden border border-border">
        {[
          { label: granularity === "daily" ? "Daily Spend" : "Weekly Spend", value: fmtCurrency(kpis.total_spend_1d) },
          { label: granularity === "daily" ? "Orders Today" : "Orders This Week", value: fmtNumber(kpis.total_orders_1d) },
          {
            label: "Avg CPA",
            value: fmtCurrency(kpis.overall_cpa_1d),
            trend: cpaTrend,
            colorClass: kpis.overall_cpa_1d <= 10 ? "text-emerald-400" : kpis.overall_cpa_1d <= 15 ? "text-amber-400" : "text-red-400",
          },
          { label: "Active Campaigns", value: fmtNumber(kpis.active_campaigns) },
          {
            label: "Open Actions",
            value: fmtNumber(kpis.open_recommendations),
            extra: kpis.critical_count > 0 ? kpis.critical_count : null,
          },
        ].map((kpi, i) => (
          <div key={i} className="bg-card px-4 py-4 flex flex-col">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1.5">{kpi.label}</p>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold tabular-nums ${kpi.colorClass || "text-foreground"}`}>
                {kpi.value}
              </span>
              {kpi.trend && (
                kpi.trend === "up"
                  ? <TrendingUp className="w-3.5 h-3.5 text-red-400" />
                  : <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
              )}
              {kpi.extra && (
                <span className="text-xs font-semibold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">
                  {kpi.extra} critical
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Performance Trends Chart */}
      <PerformanceChart granularity={granularity} />

      {/* Product Family Grid */}
      <div>
        <div className="flex items-baseline gap-2 mb-3">
          <h2 className="text-lg font-semibold">Product Families</h2>
          <span className="text-xs text-muted-foreground">Click to drill down</span>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No product families found. Check your API configuration.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((product) => {
              const cpaTrend = product.cpa_7d > product.cpa_30d ? "up" : "down";
              return (
                <Link key={product.name} href={`/products/${encodeURIComponent(product.name)}`}>
                  <div
                    className={`bg-card border border-border border-l-[3px] ${healthBorderColor(product.health)} rounded-lg p-4 hover:bg-accent/50 hover:border-primary/30 hover:border-l-[3px] ${healthBorderColor(product.health)} transition-all cursor-pointer group`}
                  >
                    {/* Name + Health */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {healthDot(product.health)}
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {product.critical_count > 0 && (
                          <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">
                            {product.critical_count} critical
                          </span>
                        )}
                        {product.recommendations_count > 0 && (
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                            product.recommendations_count >= 5
                              ? "text-amber-400 bg-amber-500/10"
                              : "text-purple bg-purple/10"
                          }`}>
                            {product.recommendations_count} recs
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mini Metrics */}
                    <div className="grid grid-cols-3 gap-3 text-sm mb-2.5">
                      <div>
                        <p className="text-muted-foreground text-[11px]">Spend</p>
                        <p className="font-semibold tabular-nums">{fmtCurrency(product.spend_1d)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-[11px]">Orders</p>
                        <p className="font-semibold tabular-nums">{fmtNumber(product.orders_1d)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-[11px]">CPA</p>
                        <p className={`font-semibold tabular-nums ${
                          product.cpa_1d <= product.target_cpa ? "text-emerald-400"
                            : product.cpa_1d <= product.target_cpa * 1.5 ? "text-amber-400"
                            : "text-red-400"
                        }`}>
                          {fmtCurrency(product.cpa_1d)}
                        </p>
                      </div>
                    </div>

                    {/* Target + Trend */}
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Target: {fmtCurrency(product.target_cpa)}</span>
                      <div className="flex items-center gap-1">
                        <span>7d trend</span>
                        {cpaTrend === "up" ? (
                          <TrendingUp className="w-3 h-3 text-red-400" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-emerald-400" />
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
