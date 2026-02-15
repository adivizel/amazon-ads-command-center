"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi, fmtCurrency, fmtPercent } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";

interface HarvestRow {
  id: string;
  search_term: string;
  source_campaign: string;
  clicks: number;
  orders: number;
  acos: number | null;
  spend: number;
  status: string;
  harvested_to?: string;
  match_type?: string;
}

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Harvest" },
];

const statusStyles: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  harvested: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/15 text-red-400 border-red-500/20",
};

export default function HarvestPage() {
  const f = useFilters();
  const [data, setData] = useState<HarvestRow[]>([]);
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
    fetchApi<HarvestRow[]>(`/api/v1/harvest?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load harvest data"); })
      .finally(() => setLoading(false));
  }, [f.startDate, f.endDate, f.portfolio]);

  const reload = () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ start_date: f.startDate, end_date: f.endDate });
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<HarvestRow[]>(`/api/v1/harvest?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load harvest data"); })
      .finally(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Harvest"
        subtitle={`${data.length} search terms for harvesting`}
        breadcrumbs={breadcrumbs}
      />

      {loading ? (
        <LoadingSkeleton variant="table-row" count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-12 text-center">
          <p className="text-white/20 text-sm">No harvest candidates found</p>
          <p className="text-white/10 text-xs mt-1">Search terms eligible for harvesting will appear here</p>
        </div>
      ) : (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/[0.03]">
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Search Term</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Source Campaign</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-right">Clicks</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-right">Orders</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-right">Spend</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-right">ACoS</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr
                    key={row.id || i}
                    className={`border-t border-white/[0.04] hover:bg-white/[0.03] transition-colors ${i % 2 === 1 ? "bg-white/[0.01]" : ""}`}
                  >
                    <td className="px-4 py-3 text-white text-xs font-medium">{row.search_term}</td>
                    <td className="px-4 py-3 text-white/40 text-xs max-w-[200px] truncate">{row.source_campaign}</td>
                    <td className="px-4 py-3 text-white/70 text-xs text-right tabular-nums">{row.clicks}</td>
                    <td className="px-4 py-3 text-white/70 text-xs text-right tabular-nums">{row.orders}</td>
                    <td className="px-4 py-3 text-white/70 text-xs text-right tabular-nums">{fmtCurrency(row.spend)}</td>
                    <td className="px-4 py-3 text-xs text-right tabular-nums">
                      <span className={row.acos !== null && row.acos <= 25 ? "text-emerald-400" : "text-red-400"}>
                        {row.acos !== null ? fmtPercent(row.acos) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${statusStyles[row.status] || "bg-white/10 text-white/50 border-white/10"}`}>
                        {row.status}
                      </span>
                    </td>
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
