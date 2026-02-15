"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";

interface DecisionLogEntry {
  id: string;
  timestamp: string;
  action: string;
  type: string;
  target: string;
  campaign?: string;
  reason: string;
  old_value?: string;
  new_value?: string;
  status: string;
  actor: string;
}

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Decision Log" },
];

const actionStyles: Record<string, string> = {
  approved: "bg-emerald-500/15 text-emerald-400",
  rejected: "bg-red-500/15 text-red-400",
  auto: "bg-blue-500/15 text-blue-400",
  pending: "bg-amber-500/15 text-amber-400",
};

export default function DecisionLogPage() {
  const f = useFilters();
  const [data, setData] = useState<DecisionLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({
      start_date: f.startDate,
      end_date: f.endDate,
    });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<DecisionLogEntry[]>(`/api/v1/decision-log?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load decision log"); })
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio]);

  const reload = () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ start_date: f.startDate, end_date: f.endDate });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<DecisionLogEntry[]>(`/api/v1/decision-log?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load decision log"); })
      .finally(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Decision Log"
        subtitle={`${data.length} logged decisions`}
        breadcrumbs={breadcrumbs}
      />

      {loading ? (
        <LoadingSkeleton variant="table-row" count={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-12 text-center">
          <p className="text-white/20 text-sm">No decisions logged yet</p>
          <p className="text-white/10 text-xs mt-1">Approved and rejected recommendations will be recorded here</p>
        </div>
      ) : (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/[0.03]">
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Time</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Action</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Type</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Target</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Campaign</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Reason</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center">Status</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Actor</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr
                    key={row.id || i}
                    className={`border-t border-white/[0.04] hover:bg-white/[0.03] transition-colors ${i % 2 === 1 ? "bg-white/[0.01]" : ""}`}
                  >
                    <td className="px-4 py-3 text-white/30 text-xs whitespace-nowrap">{row.timestamp}</td>
                    <td className="px-4 py-3 text-white text-xs font-medium">{row.action}</td>
                    <td className="px-4 py-3 text-white/40 text-xs">{row.type}</td>
                    <td className="px-4 py-3 text-white/70 text-xs font-medium">{row.target}</td>
                    <td className="px-4 py-3 text-white/40 text-xs max-w-[160px] truncate">{row.campaign || "—"}</td>
                    <td className="px-4 py-3 text-white/30 text-xs max-w-[200px] truncate">{row.reason}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${actionStyles[row.status] || "bg-white/10 text-white/50"}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/30 text-xs">{row.actor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
