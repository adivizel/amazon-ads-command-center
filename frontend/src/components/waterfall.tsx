"use client";

import { CheckCircle2, XCircle, MinusCircle, Ban, ChevronRight } from "lucide-react";

/* ── Types ─────────────────────────────────────────────────────── */

export interface WaterfallSignal {
  key: string;       // "1d" | "7d" | "30d" | "lifetime"
  label: string;
  signal: "efficient" | "overspend" | "no_data" | "no_conv";
  spend: number;
  orders: number;
}

export interface WaterfallAgreement {
  signals: WaterfallSignal[];
  agreeing: number;
  total: number;
  dominant: string;
}

/* Legacy props kept for backward-compat */
interface WaterfallLayer {
  clicks: number;
  spend: number;
  orders: number;
  cpa: number | null;
  acos: number | null;
  status: string;
  reason: string;
}

export interface WaterfallProps {
  /** New-style agreement object from v2 API */
  agreement?: WaterfallAgreement;
  /** Legacy waterfall layers (keyword detail) */
  waterfall?: {
    layer_1d: WaterfallLayer;
    layer_7d: WaterfallLayer;
    layer_30d: WaterfallLayer;
    layer_lifetime: WaterfallLayer;
  };
  triggeredLayer?: string;
  targetCpa?: number;
}

/* ── Signal styling ────────────────────────────────────────────── */

const signalConfig: Record<string, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  efficient: { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/15 border-emerald-500/30", label: "Efficient" },
  overspend: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/15 border-red-500/30", label: "Overspend" },
  no_data:   { icon: MinusCircle, color: "text-gray-400", bg: "bg-white/[0.04] border-white/[0.08]", label: "No Data" },
  no_conv:   { icon: Ban, color: "text-purple-400", bg: "bg-purple-500/15 border-purple-500/30", label: "No Conv" },
};

function agreementColor(dominant: string): string {
  if (dominant === "efficient") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
  if (dominant === "overspend") return "bg-red-500/20 text-red-400 border-red-500/30";
  if (dominant === "no_conv") return "bg-purple-500/20 text-purple-400 border-purple-500/30";
  return "bg-amber-500/20 text-amber-400 border-amber-500/30";
}

function arrowColor(from: string, to: string): string {
  if (from === to) {
    if (from === "efficient") return "text-emerald-500/60";
    if (from === "overspend") return "text-red-500/60";
    if (from === "no_conv") return "text-purple-500/60";
  }
  return "text-white/20";
}

/* ── Component ─────────────────────────────────────────────────── */

export function Waterfall({ agreement, waterfall, triggeredLayer, targetCpa }: WaterfallProps) {
  // If we have the new agreement object, use the v2 visualization
  if (agreement?.signals) {
    return <WaterfallV2 agreement={agreement} />;
  }
  // Fallback to legacy vertical list
  if (waterfall) {
    return <WaterfallLegacy waterfall={waterfall} triggeredLayer={triggeredLayer} targetCpa={targetCpa} />;
  }
  return null;
}

/* ── V2: Horizontal flow with agreement ────────────────────────── */

function WaterfallV2({ agreement }: { agreement: WaterfallAgreement }) {
  const { signals, agreeing, total, dominant } = agreement;

  return (
    <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4 space-y-4">
      {/* Agreement Summary Bar */}
      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${agreementColor(dominant)}`}>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">{agreeing}/{total}</span>
          <span className="text-sm opacity-80">layers agree</span>
        </div>
        <span className="text-sm font-semibold capitalize">{signalConfig[dominant]?.label ?? dominant}</span>
      </div>

      {/* Horizontal flow: 1d → 7d → 30d → lifetime */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {signals.map((sig, idx) => {
          const cfg = signalConfig[sig.signal] || signalConfig.no_data;
          const Icon = cfg.icon;
          return (
            <div key={sig.key} className="flex items-center">
              {/* Layer card */}
              <div className={`flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border min-w-[100px] ${cfg.bg}`}>
                <span className="text-[10px] uppercase tracking-wider text-white/50 font-medium">{sig.key}</span>
                <Icon className={`w-6 h-6 ${cfg.color}`} />
                <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>
                <div className="text-[10px] text-white/40 space-y-0.5 text-center">
                  <div>${sig.spend.toFixed(2)}</div>
                  <div>{sig.orders} orders</div>
                </div>
              </div>
              {/* Arrow between layers */}
              {idx < signals.length - 1 && (
                <ChevronRight
                  className={`w-5 h-5 mx-0.5 shrink-0 ${arrowColor(sig.signal, signals[idx + 1].signal)}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Legacy: Vertical cards (keyword detail page) ──────────────── */

const layerMeta: Record<string, { label: string; timeframe: string }> = {
  layer_1d: { label: "Yesterday", timeframe: "1 Day" },
  layer_7d: { label: "Short Term", timeframe: "7 Days" },
  layer_30d: { label: "Medium Term", timeframe: "30 Days" },
  layer_lifetime: { label: "Lifetime", timeframe: "All Time" },
};

function fmtVal(n: number | null): string {
  if (n === null || n === undefined) return "—";
  return `$${n.toFixed(2)}`;
}

function fmtPct(n: number | null): string {
  if (n === null || n === undefined) return "—";
  return `${(n * 100).toFixed(1)}%`;
}

function WaterfallLegacy({ waterfall, triggeredLayer, targetCpa }: {
  waterfall: NonNullable<WaterfallProps["waterfall"]>;
  triggeredLayer?: string;
  targetCpa?: number;
}) {
  const layers = ["layer_1d", "layer_7d", "layer_30d", "layer_lifetime"] as const;

  return (
    <div className="space-y-3">
      {layers.map((key) => {
        const layer = waterfall[key];
        const isTriggered = triggeredLayer === key;
        const meta = layerMeta[key];
        const hasData = layer.clicks > 0 || layer.spend > 0;

        return (
          <div
            key={key}
            className={`bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4 transition-colors ${
              isTriggered ? "border-l-4 border-l-purple-500" : ""
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-white/90">
                {meta.label}{" "}
                <span className="text-white/40 font-normal">({meta.timeframe})</span>
              </h4>
              {isTriggered && (
                <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-medium">
                  ⚡ Triggered
                </span>
              )}
            </div>
            {!hasData ? (
              <p className="text-sm text-white/40 italic">Insufficient data</p>
            ) : (
              <div className="grid grid-cols-5 gap-3 text-sm">
                <div><span className="text-white/40 text-xs">Clicks</span><p className="font-semibold tabular-nums text-white/80">{layer.clicks.toLocaleString()}</p></div>
                <div><span className="text-white/40 text-xs">Spend</span><p className="font-semibold tabular-nums text-white/80">{fmtVal(layer.spend)}</p></div>
                <div><span className="text-white/40 text-xs">Orders</span><p className="font-semibold tabular-nums text-white/80">{layer.orders.toLocaleString()}</p></div>
                <div><span className="text-white/40 text-xs">CPA</span><p className={`font-semibold tabular-nums ${layer.cpa !== null && targetCpa ? (layer.cpa <= targetCpa ? "text-emerald-400" : "text-red-400") : "text-white/80"}`}>{fmtVal(layer.cpa)}</p></div>
                <div><span className="text-white/40 text-xs">ACoS</span><p className="font-semibold tabular-nums text-white/80">{fmtPct(layer.acos)}</p></div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
