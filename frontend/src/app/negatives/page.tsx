"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/lib/context";
import { fetchApi } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { ErrorState } from "@/components/error-state";

interface NegativeKeyword {
  id: string;
  keyword: string;
  match_type: string;
  campaign: string;
  ad_group?: string;
  level: string;
  added_date?: string;
  source?: string;
}

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Negatives" },
];

export default function NegativesPage() {
  const f = useFilters();
  const [data, setData] = useState<NegativeKeyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<NegativeKeyword[]>(`/api/v1/negatives?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load negatives"); })
      .finally(() => setLoading(false));
  }, [f.portfolio]);

  const reload = () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (f.portfolio !== "All") params.set("portfolio", f.portfolio);
    fetchApi<NegativeKeyword[]>(`/api/v1/negatives?${params}`)
      .then(setData)
      .catch((err) => { setData([]); setError(err?.message || "Failed to load negatives"); })
      .finally(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Negatives"
        subtitle={`${data.length} negative keywords`}
        breadcrumbs={breadcrumbs}
      />

      {loading ? (
        <LoadingSkeleton variant="table-row" count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-12 text-center">
          <p className="text-white/20 text-sm">No negative keywords found</p>
          <p className="text-white/10 text-xs mt-1">Negative keywords will appear here once added via recommendations</p>
        </div>
      ) : (
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/[0.03]">
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Keyword</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Match Type</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Level</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Campaign</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Source</th>
                  <th className="px-4 py-3 text-[10px] font-medium text-white/30 uppercase tracking-wider text-left">Added</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr
                    key={row.id || i}
                    className={`border-t border-white/[0.04] hover:bg-white/[0.03] transition-colors ${i % 2 === 1 ? "bg-white/[0.01]" : ""}`}
                  >
                    <td className="px-4 py-3 text-white text-xs font-medium">{row.keyword}</td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">
                        {row.match_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs">{row.level}</td>
                    <td className="px-4 py-3 text-white/40 text-xs max-w-[200px] truncate">{row.campaign}</td>
                    <td className="px-4 py-3 text-white/30 text-xs">{row.source || "—"}</td>
                    <td className="px-4 py-3 text-white/30 text-xs">{row.added_date || "—"}</td>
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
