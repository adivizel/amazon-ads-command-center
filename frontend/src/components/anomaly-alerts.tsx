"use client";

import { useEffect, useState } from "react";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { AlertTriangle, TrendingUp, Eye, DollarSign, X } from "lucide-react";

interface Anomaly {
  type: string;
  severity: string;
  campaign: string;
  metric: string;
  current_value: number;
  baseline_value: number;
  change_pct: number;
  detected_at: string;
}

const typeConfig: Record<string, { icon: React.ReactNode; label: string }> = {
  spend_spike: { icon: <DollarSign className="w-4 h-4" />, label: "Spend Spike" },
  cpa_jump: { icon: <TrendingUp className="w-4 h-4" />, label: "CPA Jump" },
  impression_drop: { icon: <Eye className="w-4 h-4" />, label: "Impression Drop" },
};

function severityColors(severity: string) {
  if (severity === "high") return { border: "border-red-500/40", bg: "bg-red-500/10", text: "text-red-400", badge: "bg-red-500/20 text-red-400" };
  return { border: "border-amber-500/40", bg: "bg-amber-500/10", text: "text-amber-400", badge: "bg-amber-500/20 text-amber-400" };
}

export function AnomalyAlerts() {
  const [alerts, setAlerts] = useState<Anomaly[]>([]);
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApi<Anomaly[]>("/api/v1/anomalies")
      .then(setAlerts)
      .catch(() => setAlerts([]))
      .finally(() => setLoading(false));
  }, []);

  const dismiss = (idx: number) => {
    setDismissed((prev) => new Set(prev).add(idx));
  };

  const visible = alerts.filter((_, i) => !dismissed.has(i));

  if (loading) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md">
        <div className="h-6 w-40 bg-secondary rounded animate-pulse mb-3" />
        <div className="space-y-2">
          {[1, 2].map((i) => <div key={i} className="h-16 bg-secondary rounded-lg animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md">
        <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4" /> Anomaly Alerts
        </h2>
        <p className="text-sm text-muted-foreground">No anomalies detected ✓</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-md" data-testid="anomaly-alerts">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" /> Anomaly Alerts
          <span className="text-xs bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-full">{visible.length}</span>
        </h2>
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {visible.map((alert, idx) => {
          const realIdx = alerts.indexOf(alert);
          const colors = severityColors(alert.severity);
          const config = typeConfig[alert.type] || { icon: <AlertTriangle className="w-4 h-4" />, label: alert.type };
          return (
            <div
              key={realIdx}
              className={`flex items-start gap-3 rounded-xl border-l-[3px] ${colors.border} ${colors.bg} px-3 py-2.5 group`}
              data-testid="anomaly-alert-item"
            >
              <div className={`mt-0.5 ${colors.text}`}>{config.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${colors.badge}`}>
                    {alert.severity === "high" ? "Critical" : "Warning"}
                  </span>
                  <span className="text-xs font-medium text-foreground">{config.label}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{alert.campaign}</p>
                <p className="text-xs text-muted-foreground">
                  {fmtCurrency(alert.current_value)} vs {fmtCurrency(alert.baseline_value)} avg
                  <span className={`ml-1 font-semibold ${colors.text}`}>
                    {alert.change_pct > 0 ? "+" : ""}{alert.change_pct}%
                  </span>
                </p>
              </div>
              <button
                onClick={() => dismiss(realIdx)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                aria-label="Dismiss alert"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
