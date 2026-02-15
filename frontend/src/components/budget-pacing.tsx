"use client";

import { useEffect, useState } from "react";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { Gauge } from "lucide-react";

interface PacingItem {
  campaign: string;
  daily_budget: number;
  spent_today: number;
  avg_daily_spend: number;
  projected_daily: number;
  pacing_ratio: number;
  pacing_status: string;
  spent_this_month: number;
  projected_monthly: number;
  monthly_budget: number;
}

function pacingColor(status: string, ratio: number) {
  if (status === "overpacing" || ratio > 1.0) return { bar: "bg-red-500", text: "text-red-400", badge: "bg-red-500/20 text-red-400" };
  if (status === "underpacing" || ratio < 0.3) return { bar: "bg-red-400", text: "text-red-400", badge: "bg-red-500/20 text-red-400" };
  if (ratio >= 0.9) return { bar: "bg-amber-500", text: "text-amber-400", badge: "bg-amber-500/20 text-amber-400" };
  return { bar: "bg-emerald-500", text: "text-emerald-400", badge: "bg-emerald-500/20 text-emerald-400" };
}

function statusLabel(status: string) {
  if (status === "overpacing") return "Over Budget";
  if (status === "underpacing") return "Under Budget";
  return "On Track";
}

export function BudgetPacing() {
  const [items, setItems] = useState<PacingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApi<PacingItem[]>("/api/v1/budget-pacing")
      .then((data) => {
        // Show top 10 sorted by most concerning first
        const sorted = [...data].sort((a, b) => {
          const scoreA = a.pacing_status === "overpacing" ? 0 : a.pacing_status === "underpacing" ? 1 : 2;
          const scoreB = b.pacing_status === "overpacing" ? 0 : b.pacing_status === "underpacing" ? 1 : 2;
          return scoreA - scoreB || Math.abs(1 - a.pacing_ratio) - Math.abs(1 - b.pacing_ratio);
        });
        setItems(sorted.slice(0, 10));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md">
        <div className="h-6 w-40 bg-secondary rounded animate-pulse mb-3" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-secondary rounded-lg animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md">
        <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
          <Gauge className="w-4 h-4" /> Budget Pacing
        </h2>
        <p className="text-sm text-muted-foreground mt-2">No budget data available</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md" data-testid="budget-pacing">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
          <Gauge className="w-4 h-4 text-blue-400" /> Budget Pacing
          <span className="text-xs text-muted-foreground">Top 10 campaigns</span>
        </h2>
      </div>
      <div className="space-y-2.5 max-h-80 overflow-y-auto">
        {items.map((item, idx) => {
          const colors = pacingColor(item.pacing_status, item.pacing_ratio);
          const pct = Math.min(item.pacing_ratio * 100, 150);
          return (
            <div key={idx} className="space-y-1" data-testid="budget-pacing-item">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground truncate max-w-[60%]" title={item.campaign}>{item.campaign}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colors.badge}`}>
                    {statusLabel(item.pacing_status)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {fmtCurrency(item.projected_daily)} / {fmtCurrency(item.daily_budget)}
                  </span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full rounded-full ${colors.bar} transition-all`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
