"use client";

import { TrendingUp, TrendingDown } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  change?: number | null;
  invertChange?: boolean; // true for metrics where down is good (ACoS, CPC)
}

export function KpiCard({ label, value, change, invertChange }: KpiCardProps) {
  const hasChange = change !== null && change !== undefined && change !== 0;
  const isPositive = invertChange ? change! < 0 : change! > 0;

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 hover:bg-white/[0.05] transition-colors">
      <p className="text-[11px] text-white/30 uppercase tracking-wider mb-2">{label}</p>
      <p className="text-2xl font-bold text-white tabular-nums">{value}</p>
      {hasChange && (
        <div className={`flex items-center gap-1 mt-1.5 text-xs ${isPositive ? "text-emerald-400" : "text-red-400"}`}>
          {change! > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{change! > 0 ? "+" : ""}{change!.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
}
