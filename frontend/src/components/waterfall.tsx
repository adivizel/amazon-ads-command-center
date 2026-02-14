"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";

interface WaterfallLayer {
  clicks: number;
  spend: number;
  orders: number;
  cpa: number | null;
  acos: number | null;
  status: string;
  reason: string;
}

interface WaterfallProps {
  waterfall: {
    layer_1d: WaterfallLayer;
    layer_7d: WaterfallLayer;
    layer_30d: WaterfallLayer;
    layer_lifetime: WaterfallLayer;
  };
  triggeredLayer?: string;
  targetCpa?: number;
}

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

export function Waterfall({ waterfall, triggeredLayer, targetCpa }: WaterfallProps) {
  const layers = ["layer_1d", "layer_7d", "layer_30d", "layer_lifetime"] as const;

  return (
    <div className="space-y-3">
      {layers.map((key) => {
        const layer = waterfall[key];
        const isTriggered = triggeredLayer === key;
        const isFlagged =
          layer.status === "flagged" || layer.status === "warning";
        const isOk = layer.status === "ok" || layer.status === "good";
        const meta = layerMeta[key];

        // Check if layer has meaningful data
        const hasData = layer.clicks > 0 || layer.spend > 0;

        return (
          <Card
            key={key}
            className={`transition-colors ${
              isTriggered
                ? "border-l-4 border-l-purple bg-purple/5"
                : "bg-card border border-border"
            }`}
          >
            <CardContent className="p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-foreground">
                  {meta.label}{" "}
                  <span className="text-muted-foreground font-normal">
                    ({meta.timeframe})
                  </span>
                </h4>
                {isTriggered && (
                  <span className="text-xs px-2 py-0.5 rounded bg-purple/20 text-purple font-medium">
                    ⚡ Triggered
                  </span>
                )}
              </div>

              {!hasData ? (
                <p className="text-sm text-muted-foreground italic">
                  Insufficient data
                </p>
              ) : (
                <>
                  {/* Metrics row */}
                  <div className="grid grid-cols-5 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-muted-foreground text-xs">Clicks</span>
                      <p className="font-semibold tabular-nums">{layer.clicks.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Spend</span>
                      <p className="font-semibold tabular-nums">{fmtVal(layer.spend)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Orders</span>
                      <p className="font-semibold tabular-nums">{layer.orders.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">CPA</span>
                      <p
                        className={`font-semibold tabular-nums ${
                          layer.cpa !== null && targetCpa
                            ? layer.cpa <= targetCpa
                              ? "text-emerald-400"
                              : "text-red-400"
                            : ""
                        }`}
                      >
                        {fmtVal(layer.cpa)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">ACoS</span>
                      <p className="font-semibold tabular-nums">{fmtPct(layer.acos)}</p>
                    </div>
                  </div>

                  {/* Status */}
                  {layer.reason && (
                    <div
                      className={`flex items-center gap-2 text-xs ${
                        isFlagged
                          ? "text-amber-400"
                          : isOk
                            ? "text-emerald-400"
                            : "text-blue-400"
                      }`}
                    >
                      {isFlagged ? (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      ) : isOk ? (
                        <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Info className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{isFlagged ? `⚠️ Flagged: ${layer.reason}` : `✓ ${layer.reason}`}</span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
