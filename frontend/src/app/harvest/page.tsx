"use client";

import { useEffect, useState } from "react";
import { Sprout, Search, ShieldAlert } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface HarvestCandidate {
  search_term: string;
  campaign: string;
  product_family: string;
  match_type: string;
  orders: number;
  clicks: number;
  spend: number;
  sales: number;
  cpa: number;
  suggested_match_type: string;
  suggested_bid: number;
}

interface CompetitorTerm {
  search_term: string;
  campaign: string;
  product_family: string;
  impressions: number;
  clicks: number;
  ctr: number;
  spend: number;
  orders: number;
  competitive_pressure: string;
}

export default function HarvestPage() {
  const [candidates, setCandidates] = useState<HarvestCandidate[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorTerm[]>([]);
  const [tab, setTab] = useState<"harvest" | "competitor">("harvest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/v1/harvest-candidates`).then((r) => r.json()),
      fetch(`${API}/api/v1/competitor-terms`).then((r) => r.json()),
    ])
      .then(([h, c]) => {
        setCandidates(h);
        setCompetitors(c);
      })
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) => `$${n.toFixed(2)}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Sprout className="w-6 h-6 text-green-400" />
          Search Term Harvesting
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Discover converting search terms to promote and competitor intelligence
        </p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("harvest")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "harvest"
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-white/10"
          }`}
        >
          <Search className="w-4 h-4 inline mr-2" />
          Harvest Candidates ({candidates.length})
        </button>
        <button
          onClick={() => setTab("competitor")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "competitor"
              ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
              : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-white/10"
          }`}
        >
          <ShieldAlert className="w-4 h-4 inline mr-2" />
          Competitor Terms ({competitors.length})
        </button>
      </div>

      {loading ? (
        <div className="text-muted-foreground text-center py-12">Loading…</div>
      ) : tab === "harvest" ? (
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="text-left px-4 py-3 font-medium">Search Term</th>
                  <th className="text-left px-4 py-3 font-medium">Campaign</th>
                  <th className="text-right px-4 py-3 font-medium">Orders</th>
                  <th className="text-right px-4 py-3 font-medium">CPA</th>
                  <th className="text-right px-4 py-3 font-medium">Spend</th>
                  <th className="text-right px-4 py-3 font-medium">Sales</th>
                  <th className="text-right px-4 py-3 font-medium">Suggested Bid</th>
                  <th className="text-center px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, i) => (
                  <tr
                    key={`${c.search_term}-${c.campaign}-${i}`}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 text-foreground font-medium">{c.search_term}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{c.campaign}</td>
                    <td className="px-4 py-3 text-right text-foreground">{c.orders}</td>
                    <td className="px-4 py-3 text-right text-foreground">{fmt(c.cpa)}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{fmt(c.spend)}</td>
                    <td className="px-4 py-3 text-right text-green-400">{fmt(c.sales)}</td>
                    <td className="px-4 py-3 text-right text-foreground">{fmt(c.suggested_bid)}</td>
                    <td className="px-4 py-3 text-center">
                      <button className="px-3 py-1 rounded-lg bg-green-500/20 text-green-400 text-xs font-medium hover:bg-green-500/30 transition-colors border border-green-500/20">
                        Add as Keyword
                      </button>
                    </td>
                  </tr>
                ))}
                {candidates.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted-foreground py-8">
                      No harvest candidates found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="text-left px-4 py-3 font-medium">Search Term</th>
                  <th className="text-left px-4 py-3 font-medium">Campaign</th>
                  <th className="text-right px-4 py-3 font-medium">Impressions</th>
                  <th className="text-right px-4 py-3 font-medium">CTR</th>
                  <th className="text-right px-4 py-3 font-medium">Spend</th>
                  <th className="text-center px-4 py-3 font-medium">Pressure</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((c, i) => (
                  <tr
                    key={`${c.search_term}-${c.campaign}-${i}`}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 text-foreground font-medium">{c.search_term}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{c.campaign}</td>
                    <td className="px-4 py-3 text-right text-foreground">
                      {c.impressions.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-foreground">{c.ctr}%</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{fmt(c.spend)}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          c.competitive_pressure === "high"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-orange-500/20 text-orange-400"
                        }`}
                      >
                        {c.competitive_pressure}
                      </span>
                    </td>
                  </tr>
                ))}
                {competitors.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted-foreground py-8">
                      No competitor terms found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
