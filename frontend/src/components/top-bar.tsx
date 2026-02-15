"use client";

import { useFilters } from "@/lib/context";
import { useState } from "react";

const portfolios = ["All", "OKB", "2 Pack", "Elbow Brace", "Wrist Brace", "Eye Mask"];

export function TopBar() {
  const f = useFilters();
  const [activePreset, setActivePreset] = useState<number | null>(30);

  const handlePreset = (days: number) => {
    setActivePreset(days);
    f.setPreset(days);
  };

  return (
    <div className="flex items-center gap-3 mb-8 flex-wrap">
      {/* Date Range */}
      <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2">
        <input
          type="date"
          value={f.startDate}
          onChange={(e) => { f.setStartDate(e.target.value); setActivePreset(null); }}
          className="bg-transparent text-white text-xs outline-none [color-scheme:dark]"
        />
        <span className="text-white/20 text-xs">→</span>
        <input
          type="date"
          value={f.endDate}
          onChange={(e) => { f.setEndDate(e.target.value); setActivePreset(null); }}
          className="bg-transparent text-white text-xs outline-none [color-scheme:dark]"
        />
      </div>

      {/* Presets */}
      <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1">
        {[
          { label: "Today", days: 0 },
          { label: "7d", days: 7 },
          { label: "30d", days: 30 },
          { label: "90d", days: 90 },
        ].map((p) => (
          <button
            key={p.label}
            onClick={() => handlePreset(p.days)}
            className={`px-3 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-200 ${
              activePreset === p.days
                ? "bg-white/[0.08] text-white shadow-sm"
                : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Compare Toggle */}
      <button
        onClick={() => f.setCompareEnabled(!f.compareEnabled)}
        className={`flex items-center gap-2 px-4 py-2 text-[11px] font-medium rounded-xl border transition-all duration-200 ${
          f.compareEnabled
            ? "bg-blue-500/10 border-blue-500/25 text-blue-400"
            : "bg-white/[0.04] border-white/[0.08] text-white/40 hover:text-white/60"
        }`}
      >
        <div className={`w-7 h-4 rounded-full transition-all duration-200 flex items-center ${
          f.compareEnabled ? "bg-blue-500/30 justify-end" : "bg-white/10 justify-start"
        }`}>
          <div className={`w-3 h-3 rounded-full mx-0.5 transition-all duration-200 ${
            f.compareEnabled ? "bg-blue-400" : "bg-white/30"
          }`} />
        </div>
        Compare
      </button>

      {/* Compare dates */}
      {f.compareEnabled && (
        <div className="flex items-center gap-2 bg-blue-500/[0.06] border border-blue-500/15 rounded-xl px-4 py-2">
          <input
            type="date"
            value={f.compareStart}
            onChange={(e) => f.setCompareStart(e.target.value)}
            className="bg-transparent text-blue-400 text-xs outline-none [color-scheme:dark]"
          />
          <span className="text-blue-400/20 text-xs">→</span>
          <input
            type="date"
            value={f.compareEnd}
            onChange={(e) => f.setCompareEnd(e.target.value)}
            className="bg-transparent text-blue-400 text-xs outline-none [color-scheme:dark]"
          />
        </div>
      )}

      {/* Portfolio Filter */}
      <select
        value={f.portfolio}
        onChange={(e) => f.setPortfolio(e.target.value)}
        className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2 text-xs text-white outline-none ml-auto [color-scheme:dark] cursor-pointer hover:bg-white/[0.06] transition-colors"
      >
        {portfolios.map((p) => (
          <option key={p} value={p} className="bg-[#0c0c14]">{p === "All" ? "All Portfolios" : p}</option>
        ))}
      </select>
    </div>
  );
}
