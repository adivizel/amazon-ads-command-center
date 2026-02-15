"use client";

import { useEffect, useState } from "react";
import {
  Sun,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Ban,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Minus,
  Loader2,
} from "lucide-react";
import { fetchApi, fmtCurrency, fmtPercent } from "@/lib/api";

interface MorningBriefData {
  yesterday: {
    sales: number;
    spend: number;
    orders: number;
    acos: number;
    roas: number;
  };
  last_week: {
    sales: number;
    spend: number;
    orders: number;
    acos: number;
    roas: number;
  };
  wow_change: {
    sales: number;
    spend: number;
    acos: number;
    orders: number;
    roas: number;
  };
  overnight_change: {
    orders_diff: number;
    spend_diff: number;
  };
  top_recommendations: Array<{
    id: string;
    keyword: string;
    campaign: string;
    action: string;
    product_family: string;
    confidence: string;
  }>;
  alerts: {
    campaigns_over_cpa: number;
    negative_candidates_count: number;
    top_performing_keywords: Array<{ keyword: string; sales: number }>;
  };
  acos_target: number;
}

function ChangeArrow({ value }: { value: number }) {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-emerald-400 text-xs">
        <ArrowUpRight className="w-3 h-3" />
        +{value}%
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-red-400 text-xs">
        <ArrowDownRight className="w-3 h-3" />
        {value}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-white/30 text-xs">
      <Minus className="w-3 h-3" />
      0%
    </span>
  );
}

function actionIcon(action: string) {
  switch (action.toLowerCase()) {
    case "decrease_bid":
      return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
    case "increase_bid":
      return <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />;
    case "learning":
      return <Loader2 className="w-3.5 h-3.5 text-blue-400" />;
    case "pause":
      return <Ban className="w-3.5 h-3.5 text-amber-400" />;
    default:
      return <Zap className="w-3.5 h-3.5 text-purple-400" />;
  }
}

export function MorningBrief() {
  const [data, setData] = useState<MorningBriefData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApi<MorningBriefData>("/api/v1/morning-brief")
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-500/[0.06] via-purple-500/[0.04] to-transparent border border-blue-500/10 rounded-2xl p-6 animate-pulse">
        <div className="h-6 w-48 bg-white/5 rounded mb-4" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-white/5 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const acosOk = data.yesterday.acos <= data.acos_target;

  return (
    <div className="bg-gradient-to-r from-blue-500/[0.06] via-purple-500/[0.04] to-transparent border border-blue-500/10 rounded-2xl p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl" />

      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
          <Sun className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-[15px] font-bold text-white">
            {greeting}, Adi!
          </h2>
          <p className="text-[12px] text-white/30">
            Since yesterday: +{data.overnight_change.orders_diff} orders, $
            {Math.abs(data.overnight_change.spend_diff).toFixed(0)}{" "}
            {data.overnight_change.spend_diff >= 0 ? "more" : "less"} spend
          </p>
        </div>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Total Sales — largest */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400/60" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">
              Yesterday Sales
            </span>
          </div>
          <p className="text-2xl font-bold text-emerald-400 tabular-nums">
            {fmtCurrency(data.yesterday.sales)}
          </p>
          <ChangeArrow value={data.wow_change.sales} />
        </div>

        {/* ACoS vs Target */}
        <div
          className={`border rounded-xl p-4 ${
            acosOk
              ? "bg-emerald-500/[0.04] border-emerald-500/10"
              : "bg-red-500/[0.04] border-red-500/10"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <Target
              className={`w-3.5 h-3.5 ${
                acosOk ? "text-emerald-400/60" : "text-red-400/60"
              }`}
            />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">
              ACoS vs Target
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p
              className={`text-xl font-bold tabular-nums ${
                acosOk ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {fmtPercent(data.yesterday.acos)}
            </p>
            <p className="text-[11px] text-white/20">
              / {fmtPercent(data.acos_target)}
            </p>
          </div>
          <ChangeArrow value={data.wow_change.acos} />
        </div>

        {/* Spend */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-3.5 h-3.5 text-blue-400/60" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">
              Spend
            </span>
          </div>
          <p className="text-xl font-bold text-white/80 tabular-nums">
            {fmtCurrency(data.yesterday.spend)}
          </p>
          <ChangeArrow value={data.wow_change.spend} />
        </div>

        {/* ROAS */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-3.5 h-3.5 text-purple-400/60" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">
              ROAS
            </span>
          </div>
          <p className="text-xl font-bold text-white/80 tabular-nums">
            {data.yesterday.roas.toFixed(2)}x
          </p>
          <ChangeArrow value={data.wow_change.roas} />
        </div>
      </div>

      {/* Bottom: Recommendations + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Recommendations */}
        {data.top_recommendations.length > 0 && (
          <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
            <h3 className="text-[11px] text-white/30 uppercase tracking-wider mb-3">
              Top Recommendations
            </h3>
            <div className="space-y-2">
              {data.top_recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center gap-2 text-[12px]"
                >
                  {actionIcon(rec.action)}
                  <span className="text-white/70 truncate flex-1">
                    {rec.keyword}
                  </span>
                  <span className="text-white/20 text-[10px]">
                    {rec.action.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alerts */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4 space-y-2">
          <h3 className="text-[11px] text-white/30 uppercase tracking-wider mb-3">
            Alerts
          </h3>
          {data.alerts.campaigns_over_cpa > 0 && (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] text-amber-400/80">
                {data.alerts.campaigns_over_cpa} campaigns over CPA target
              </span>
            </div>
          )}
          {data.alerts.negative_candidates_count > 0 && (
            <div className="flex items-center gap-2">
              <Ban className="w-3.5 h-3.5 text-red-400" />
              <span className="text-[11px] text-red-400/80">
                {data.alerts.negative_candidates_count} negative candidates
                ready
              </span>
            </div>
          )}
          {data.alerts.campaigns_over_cpa === 0 &&
            data.alerts.negative_candidates_count === 0 && (
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] text-emerald-400/80">
                  All clear — no alerts today
                </span>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
