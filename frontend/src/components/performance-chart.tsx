"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { fetchApi, fmtCurrency } from "@/lib/api";

interface TrendPoint {
  date: string;
  spend: number;
  sales: number;
  orders: number;
  acos: number;
}

interface PerformanceChartProps {
  granularity?: "daily" | "weekly";
  portfolio?: string;
}

function aggregateWeekly(data: TrendPoint[]): TrendPoint[] {
  const weeks: Record<string, TrendPoint> = {};
  for (const d of data) {
    const dt = new Date(d.date);
    // ISO week start (Monday)
    const day = dt.getDay();
    const diff = dt.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(dt.setDate(diff)).toISOString().split("T")[0];
    if (!weeks[weekStart]) {
      weeks[weekStart] = { date: weekStart, spend: 0, sales: 0, orders: 0, acos: 0 };
    }
    weeks[weekStart].spend += d.spend;
    weeks[weekStart].sales += d.sales;
    weeks[weekStart].orders += d.orders;
  }
  return Object.values(weeks)
    .map((w) => ({
      ...w,
      spend: Math.round(w.spend * 100) / 100,
      sales: Math.round(w.sales * 100) / 100,
      acos: w.sales > 0 ? Math.round((w.spend / w.sales) * 10000) / 100 : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#12121a]/95 border border-white/10 backdrop-blur-md px-4 py-3 shadow-xl">
      <p className="text-xs text-muted-foreground mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-semibold text-foreground">
            {entry.name === "ACoS" ? `${entry.value}%` : fmtCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function PerformanceChart({ granularity = "daily", portfolio }: PerformanceChartProps) {
  const [data, setData] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const param = portfolio && portfolio !== "All" ? `?product_family=${encodeURIComponent(portfolio)}` : "";
    fetchApi<{ daily_trend: TrendPoint[] }>(`/api/analytics${param}`)
      .then((res) => {
        const raw = res.daily_trend || [];
        setData(granularity === "weekly" ? aggregateWeekly(raw) : raw);
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [granularity, portfolio]);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 backdrop-blur-md">
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-sm text-muted-foreground animate-pulse">Loading chart…</div>
        </div>
      </div>
    );
  }

  if (!data.length) return null;

  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 backdrop-blur-md">
      <h3 className="text-sm font-semibold mb-4 text-foreground">
        Performance Trends
        <span className="text-muted-foreground font-normal ml-2 text-xs">
          {granularity === "daily" ? "Daily" : "Weekly"} · {data.length} periods
        </span>
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#64748b", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
            tickFormatter={(v: string) => {
              const d = new Date(v);
              return `${d.getMonth() + 1}/${d.getDate()}`;
            }}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: "#64748b", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: "#64748b", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `${v}%`}
            domain={[0, "auto"]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "#94a3b8" }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="sales"
            name="Sales"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#salesGrad)"
            dot={false}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="spend"
            name="Spend"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#spendGrad)"
            dot={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="acos"
            name="ACoS"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            strokeDasharray="4 2"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
