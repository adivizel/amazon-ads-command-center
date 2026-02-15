'use client';

import { useEffect, useState } from 'react';
import { fetchApi, fmtCurrency } from '@/lib/api';
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";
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
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  LabelList,
} from 'recharts';

/* ── types ── */
interface DailyTrend {
  date: string;
  spend: number;
  sales: number;
  orders: number;
  acos: number;
}
interface ProductBreakdown {
  product_family: string;
  spend: number;
  sales: number;
  orders: number;
}
interface KeywordRow {
  keyword: string;
  spend: number;
  orders: number;
  acos: number;
}
interface AcosDaily {
  date: string;
  acos: number;
  target: number;
}
interface AnalyticsData {
  daily_trend: DailyTrend[];
  by_product: ProductBreakdown[];
  by_campaign_type: { type: string; spend: number; sales: number }[];
  top_keywords: KeywordRow[];
  acos_daily: AcosDaily[];
}

/* ── constants ── */
const PIE_COLORS = ['#6C5CE7', '#3B82F6', '#00D26A', '#FBBF24', '#EF4444', '#EC4899'];

const GRID_STROKE = 'hsl(230 10% 15%)';
const AXIS_PROPS = { stroke: '#475569', tick: { fill: '#64748B', fontSize: 12 } };
const TOOLTIP_STYLE = {
  backgroundColor: 'hsl(230 15% 8%)',
  border: '1px solid hsl(230 10% 15%)',
  borderRadius: '8px',
  color: '#F1F5F9',
};

function fmtDate(d: string) {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function fmtDollarAxis(v: number) {
  return v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`;
}

/* ── page ── */
export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [products, setProducts] = useState<ProductBreakdown[]>([]);

  // Load initial data to populate product list
  useEffect(() => {
    fetchApi<AnalyticsData>('/api/analytics')
      .then((d) => setProducts(d.by_product))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const q = filter === 'all' ? '' : `?product_family=${encodeURIComponent(filter)}`;
    fetchApi<AnalyticsData>(`/api/analytics${q}`)
      .then((d) => {
        setData(d);
        if (filter === 'all') setProducts(d.by_product);
      })
      .catch(() => setError('Failed to load analytics data'))
      .finally(() => setLoading(false));
  }, [filter]);

  /* loading */
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading analytics…</div>
      </div>
    );
  }

  /* error */
  if (error && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const topKw = data.top_keywords.slice(0, 15);
  const totalSpend = data.by_product.reduce((s, p) => s + p.spend, 0);
  const acosTarget = data.acos_daily[0]?.target ?? 25;

  return (
    <div className="space-y-6">
      {/* Header + Filter */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Analytics</h1>
          <p className="text-sm text-muted-foreground">Account performance overview</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Products</option>
          {products.map((p) => (
            <option key={p.product_family} value={p.product_family}>
              {p.product_family}
            </option>
          ))}
        </select>
      </div>

      {/* Row 1 — Revenue vs Spend Trend */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Revenue vs Spend · 30 Day Trend</h3>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data.daily_trend}>
            <defs>
              <linearGradient id="gradSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6C5CE7" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6C5CE7" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D26A" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#00D26A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
            <XAxis dataKey="date" {...AXIS_PROPS} tickFormatter={fmtDate} />
            <YAxis {...AXIS_PROPS} tickFormatter={fmtDollarAxis} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={((v: number) => fmtCurrency(v)) as any} labelFormatter={fmtDate as any} />
            <Area type="monotone" dataKey="spend" stroke="#6C5CE7" fill="url(#gradSpend)" name="Spend" />
            <Area type="monotone" dataKey="sales" stroke="#00D26A" fill="url(#gradRevenue)" name="Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Row 2 — ACoS + Pie */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ACoS Trend */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">ACoS Trend · Daily</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.acos_daily}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis dataKey="date" {...AXIS_PROPS} tickFormatter={fmtDate} />
              <YAxis {...AXIS_PROPS} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={((v: number) => `${v.toFixed(1)}%`) as any} labelFormatter={fmtDate as any} />
              <ReferenceLine y={acosTarget} stroke="#EF4444" strokeDasharray="6 4" label={{ value: `Target ${acosTarget}%`, fill: '#EF4444', fontSize: 11, position: 'insideTopRight' }} />
              <Line type="monotone" dataKey="acos" stroke="#3B82F6" strokeWidth={2} dot={false} name="ACoS" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Spend by Product Family (donut) */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Spend by Product Family</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.by_product}
                dataKey="spend"
                nameKey="product_family"
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
              >
                {data.by_product.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={((v: number) => fmtCurrency(v)) as any} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, color: '#64748B' }}
              />
              {/* Center label */}
              <text x="50%" y="43%" textAnchor="middle" dominantBaseline="central" fill="#F1F5F9" fontSize={18} fontWeight={700}>
                {fmtCurrency(totalSpend)}
              </text>
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="#64748B" fontSize={11}>
                Total Spend
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3 — Top Keywords */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Top Keywords by Spend</h3>
        {topKw.length === 0 ? (
          <p className="text-muted-foreground text-sm py-8 text-center">No keyword data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(400, topKw.length * 34)}>
            <BarChart data={topKw} layout="vertical" margin={{ left: 140, right: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
              <XAxis type="number" {...AXIS_PROPS} tickFormatter={fmtDollarAxis} />
              <YAxis type="category" dataKey="keyword" {...AXIS_PROPS} width={130} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={((v: number) => fmtCurrency(v)) as any} />
              <Bar dataKey="spend" radius={[0, 4, 4, 0]} name="Spend">
                {topKw.map((kw, i) => (
                  <Cell key={i} fill={kw.acos <= (acosTarget * 1.2) ? '#00D26A' : kw.acos <= (acosTarget * 1.8) ? '#FBBF24' : '#EF4444'} />
                ))}
                <LabelList dataKey="spend" position="right" formatter={((v: number) => fmtCurrency(v)) as any} style={{ fill: '#64748B', fontSize: 11 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
