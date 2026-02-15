"use client";

import { Sun, AlertTriangle, TrendingUp, Ban, Target } from "lucide-react";
import { fmtCurrency, fmtPercent } from "@/lib/api";

interface MorningBriefProps {
  yesterdaySales: number;
  yesterdaySpend: number;
  yesterdayAcos: number;
  acosTarget: number;
  campaignsOverCpa: number;
  topKeywords: string[];
  negativeCandidatesCount: number;
}

export function MorningBrief({
  yesterdaySales,
  yesterdaySpend,
  yesterdayAcos,
  acosTarget,
  campaignsOverCpa,
  topKeywords,
  negativeCandidatesCount,
}: MorningBriefProps) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const acosOk = yesterdayAcos <= acosTarget;

  return (
    <div className="bg-gradient-to-r from-blue-500/[0.06] via-purple-500/[0.04] to-transparent border border-blue-500/10 rounded-2xl p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl" />
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
          <Sun className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-[15px] font-bold text-white">{greeting}, Adi!</h2>
          <p className="text-[12px] text-white/30">Here&apos;s what happened overnight...</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Yesterday's Sales */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400/60" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">Yesterday Sales</span>
          </div>
          <p className="text-xl font-bold text-emerald-400 tabular-nums">{fmtCurrency(yesterdaySales)}</p>
        </div>

        {/* Yesterday's Spend */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-3.5 h-3.5 text-blue-400/60" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">Spend</span>
          </div>
          <p className="text-xl font-bold text-white/80 tabular-nums">{fmtCurrency(yesterdaySpend)}</p>
        </div>

        {/* ACoS vs Target */}
        <div className={`border rounded-xl p-4 ${acosOk ? "bg-emerald-500/[0.04] border-emerald-500/10" : "bg-red-500/[0.04] border-red-500/10"}`}>
          <div className="flex items-center gap-2 mb-2">
            <Target className={`w-3.5 h-3.5 ${acosOk ? "text-emerald-400/60" : "text-red-400/60"}`} />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">ACoS vs Target</span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className={`text-xl font-bold tabular-nums ${acosOk ? "text-emerald-400" : "text-red-400"}`}>{fmtPercent(yesterdayAcos)}</p>
            <p className="text-[11px] text-white/20">/ {fmtPercent(acosTarget)}</p>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4 space-y-2">
          {campaignsOverCpa > 0 && (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] text-amber-400/80">{campaignsOverCpa} campaigns over CPA target</span>
            </div>
          )}
          {negativeCandidatesCount > 0 && (
            <div className="flex items-center gap-2">
              <Ban className="w-3.5 h-3.5 text-red-400" />
              <span className="text-[11px] text-red-400/80">{negativeCandidatesCount} negative candidates ready</span>
            </div>
          )}
          {topKeywords.length > 0 && (
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-emerald-400/80 truncate">Top: {topKeywords.slice(0, 2).join(", ")}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
