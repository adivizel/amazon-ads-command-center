"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchApi } from "@/lib/api";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { PageSkeleton } from "@/components/loading-skeleton";
import { ClipboardList, Undo2, Check, X, Filter } from "lucide-react";

interface Decision {
  id: string;
  recommendation_id: string;
  keyword: string;
  campaign: string;
  action: string;
  reason: string;
  decision: "approved" | "dismissed";
  decided_at: string;
}

interface DecisionsResponse {
  decisions: Decision[];
  total: number;
  page: number;
  page_size: number;
}

const actionLabels: Record<string, string> = {
  BID_DOWN: "Bid Down",
  BID_UP: "Bid Up",
  BID_UP_NEW: "Bid Up (New)",
  NEGATIVE_CANDIDATE: "Negative",
  MANUAL_REVIEW: "Manual Review",
  STABLE: "Stable",
  BUDGET_INCREASE: "Budget Up",
  BUDGET_DECREASE: "Budget Down",
};

type FilterType = "all" | "approved" | "dismissed";

function DecisionLogContent() {
  const [data, setData] = useState<Decision[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [undoing, setUndoing] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ filter });
    fetchApi<DecisionsResponse>(`/api/v1/decisions?${params}`)
      .then((res) => {
        setData(res.decisions);
        setTotal(res.total);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Failed to load decisions");
        setData([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUndo = async (id: string) => {
    setUndoing(id);
    try {
      await fetchApi(`/api/v1/decisions/${id}`, { method: "DELETE" });
      setData((prev) => prev.filter((d) => d.id !== id));
      setTotal((prev) => prev - 1);
    } catch {
      // ignore
    } finally {
      setUndoing(null);
    }
  };

  const filterTabs: { label: string; value: FilterType }[] = [
    { label: "All", value: "all" },
    { label: "Approved", value: "approved" },
    { label: "Dismissed", value: "dismissed" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Decision Log</h1>
          <p className="text-xs text-white/30">
            History of approved and dismissed recommendations
          </p>
        </div>
        <div className="ml-auto text-sm text-white/40 tabular-nums">{total} decisions</div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1 w-fit">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
              filter === tab.value
                ? "bg-white/[0.08] text-white shadow-sm"
                : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : data.length === 0 ? (
        <div className="text-center py-24 text-white/20">
          <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg mb-2">No decisions yet</p>
          <p className="text-sm text-white/15">
            Approve or dismiss recommendations to see them here
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-[1fr_1.5fr_120px_1fr_100px_60px] gap-4 px-6 py-3 border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-white/25 font-semibold">
            <span>Timestamp</span>
            <span>Keyword / Campaign</span>
            <span>Action</span>
            <span>Reason</span>
            <span>Decision</span>
            <span></span>
          </div>

          {/* Table Rows */}
          {data.map((d) => (
            <div
              key={d.id}
              className="grid grid-cols-[1fr_1.5fr_120px_1fr_100px_60px] gap-4 px-6 py-4 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors items-center"
            >
              {/* Timestamp */}
              <div className="text-xs text-white/40 tabular-nums">
                {new Date(d.decided_at).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>

              {/* Keyword + Campaign */}
              <div className="min-w-0">
                <p className="text-sm text-white/80 font-medium truncate">
                  {d.keyword || "—"}
                </p>
                <p className="text-[11px] text-white/25 truncate">{d.campaign || "—"}</p>
              </div>

              {/* Action */}
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-white/[0.06] text-white/50">
                  {actionLabels[d.action] || d.action || "—"}
                </span>
              </div>

              {/* Reason */}
              <p className="text-xs text-white/30 truncate">{d.reason || "—"}</p>

              {/* Decision Badge */}
              <div>
                {d.decision === "approved" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    <Check className="w-3 h-3" />
                    Approved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/20">
                    <X className="w-3 h-3" />
                    Dismissed
                  </span>
                )}
              </div>

              {/* Undo */}
              <div>
                <button
                  onClick={() => handleUndo(d.id)}
                  disabled={undoing === d.id}
                  className="p-1.5 rounded-lg text-white/20 hover:text-amber-400 hover:bg-amber-500/10 transition-all duration-200 disabled:opacity-30"
                  title="Undo decision"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DecisionLogPage() {
  return (
    <ErrorBoundary>
      <DecisionLogContent />
    </ErrorBoundary>
  );
}
