"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/breadcrumb";
import { Waterfall } from "@/components/waterfall";
import { SeverityBadge } from "@/components/severity-badge";
import { fetchApi, fmtCurrency, fmtPercent } from "@/lib/api";
import { Check, X, SkipForward, ArrowDown, ArrowUp, Ban, Minus } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

/* ── types ─────────────────────────────────────────────── */

interface KeywordData {
  keyword: string;
  campaign_id: string;
  campaign_name: string;
  product_family: string;
  match_type: string;
  current_bid: number;
  target_cpa: number;
  is_protected: boolean;
  top_of_search_pct: number;
  waterfall: {
    layer_1d: {
      clicks: number;
      spend: number;
      orders: number;
      cpa: number | null;
      acos: number | null;
      status: string;
      reason: string;
    };
    layer_7d: {
      clicks: number;
      spend: number;
      orders: number;
      cpa: number | null;
      acos: number | null;
      status: string;
      reason: string;
    };
    layer_30d: {
      clicks: number;
      spend: number;
      orders: number;
      cpa: number | null;
      acos: number | null;
      status: string;
      reason: string;
    };
    layer_lifetime: {
      clicks: number;
      spend: number;
      orders: number;
      cpa: number | null;
      acos: number | null;
      status: string;
      reason: string;
    };
  };
  recommendation: {
    id: string;
    action: string;
    severity: string;
    reason: string;
    confidence_score: number;
    time_layer: string;
    current_bid: number;
    recommended_bid: number;
    bid_change: number;
  } | null;
  daily_data: { date: string; spend: number; orders: number; clicks: number }[];
}

/* ── skeleton ──────────────────────────────────────────── */

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-secondary ${className}`} />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-4 w-80" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

/* ── helpers ───────────────────────────────────────────── */

const actionLabels: Record<string, string> = {
  BID_DOWN: "↓ Lower Bid",
  BID_UP: "↑ Raise Bid",
  ADD_NEGATIVE: "⛔ Add Negative",
  PAUSE: "⏸ Pause Keyword",
};

const severityBorderColor: Record<string, string> = {
  critical: "border-l-red-500",
  warning: "border-l-amber-400",
  info: "border-l-blue-400",
};

const severityBgColor: Record<string, string> = {
  critical: "bg-red-500/5",
  warning: "bg-amber-400/5",
  info: "bg-blue-400/5",
};

const timeLayerLabels: Record<string, string> = {
  "1d": "Yesterday (1 Day)",
  "7d": "Short Term (7 Days)",
  "30d": "Medium Term (30 Days)",
  lifetime: "Lifetime",
};

/* ── page ──────────────────────────────────────────────── */

export default function KeywordDetailPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;
  const keyword = decodeURIComponent(params.keyword as string);
  const [data, setData] = useState<KeywordData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<KeywordData>(
      `/api/keywords/${campaignId}/${encodeURIComponent(keyword)}`
    )
      .then(setData)
      .catch((e) => setError(e.message));
  }, [campaignId, keyword]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-red-400 font-medium">Failed to load keyword</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) return <LoadingSkeleton />;

  const rec = data.recommendation;

  const ActionIcon =
    rec?.action === "ADD_NEGATIVE"
      ? Ban
      : rec?.bid_change && rec.bid_change < 0
        ? ArrowDown
        : rec?.bid_change && rec.bid_change > 0
          ? ArrowUp
          : Minus;

  function handleAction(action: string) {
    alert(`Phase 1: "${action}" logged but not executed.`);
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Portfolio", href: "/" },
          {
            label: data.product_family,
            href: `/products/${encodeURIComponent(data.product_family)}`,
          },
          { label: data.campaign_name, href: `/campaigns/${data.campaign_id}` },
          { label: `"${data.keyword}"` },
        ]}
      />

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">&ldquo;{data.keyword}&rdquo;</h1>
        <Badge
          variant="outline"
          className="text-xs text-muted-foreground capitalize"
        >
          {data.match_type}
        </Badge>
        <span className="text-lg tabular-nums font-semibold text-purple">
          {fmtCurrency(data.current_bid)}
        </span>
        {data.is_protected && (
          <span className="text-sm" title="Protected keyword">
            🛡
          </span>
        )}
      </div>

      {/* Recommendation Card */}
      {rec && (
        <Card
          className={`border-l-4 ${severityBorderColor[rec.severity] || "border-l-purple"} ${severityBgColor[rec.severity] || ""} bg-card`}
        >
          <CardContent className="p-6">
            {/* Top row */}
            <div className="flex items-center gap-3 mb-4">
              <SeverityBadge severity={rec.severity} />
              <span className="text-sm font-medium">
                {actionLabels[rec.action] ?? rec.action}
              </span>
            </div>

            {/* Big bid change text */}
            <div className="flex items-center gap-2 text-xl font-bold mb-3">
              <ActionIcon className="w-5 h-5 text-purple" />
              <span>
                Current: {fmtCurrency(rec.current_bid)} → Suggested:{" "}
                {fmtCurrency(rec.recommended_bid)}{" "}
                <span
                  className={
                    rec.bid_change < 0 ? "text-emerald-400" : "text-red-400"
                  }
                >
                  ({rec.bid_change > 0 ? "+" : ""}
                  {fmtCurrency(rec.bid_change)})
                </span>
              </span>
            </div>

            {/* Reason */}
            <p className="text-sm text-muted-foreground mb-4">{rec.reason}</p>

            {/* Confidence bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Confidence</span>
                <span>{rec.confidence_score}%</span>
              </div>
              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple rounded-full transition-all"
                  style={{ width: `${rec.confidence_score}%` }}
                />
              </div>
            </div>

            {/* Time layer */}
            <div className="mb-5">
              <Badge variant="outline" className="text-xs">
                Triggered by:{" "}
                {timeLayerLabels[rec.time_layer] ?? rec.time_layer}
              </Badge>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3">
              <Button
                className="bg-purple hover:bg-purple/80 text-white"
                onClick={() => handleAction("Approve")}
              >
                <Check className="w-4 h-4 mr-1.5" /> Approve
              </Button>
              <Button
                variant="outline"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                onClick={() => handleAction("Reject")}
              >
                <X className="w-4 h-4 mr-1.5" /> Reject
              </Button>
              <Button
                variant="ghost"
                className="text-muted-foreground"
                onClick={() => handleAction("Skip")}
              >
                <SkipForward className="w-4 h-4 mr-1.5" /> Skip
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Waterfall Analysis */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Waterfall Analysis</h2>
        <Waterfall
          waterfall={data.waterfall}
          triggeredLayer={rec ? `layer_${rec.time_layer}` : undefined}
          targetCpa={data.target_cpa}
        />
      </div>

      {/* Daily Performance Chart */}
      {data.daily_data && data.daily_data.length > 0 && (
        <Card className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-sm font-semibold mb-4">
            Daily Performance (30d)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.daily_data}>
              <CartesianGrid stroke="hsl(230 10% 15%)" strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickFormatter={(v: number) => `$${v}`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: "#64748B", fontSize: 11 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(230 15% 8%)",
                  border: "1px solid hsl(230 10% 15%)",
                  borderRadius: 8,
                  color: "#e2e8f0",
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="spend"
                stroke="#6C5CE7"
                strokeWidth={2}
                dot={false}
                name="Spend ($)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="orders"
                stroke="#00D26A"
                strokeWidth={2}
                dot={false}
                name="Orders"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Context Card */}
      <Card className="bg-card border border-border rounded-xl">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold mb-4">Context</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-sm">
            <div>
              <p className="text-muted-foreground text-xs mb-1">Campaign</p>
              <p className="font-medium">{data.campaign_name}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">
                Product Family
              </p>
              <p className="font-medium">{data.product_family}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">Target CPA</p>
              <p className="font-medium">{fmtCurrency(data.target_cpa)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">Protected</p>
              <p className="font-medium">
                {data.is_protected ? "🛡 Yes" : "No"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">
                Top of Search
              </p>
              <p className="font-medium">{fmtPercent(data.top_of_search_pct)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
