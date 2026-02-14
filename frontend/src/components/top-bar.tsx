"use client";

import { useFilters } from "@/lib/context";

const portfolios = ["All", "OKB", "2 Pack", "Elbow Brace", "Wrist Brace", "Eye Mask"];

export function TopBar() {
  const f = useFilters();

  return (
    <div className="flex items-center gap-3 mb-6 flex-wrap">
      {/* Date Range */}
      <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
        <input
          type="date"
          value={f.startDate}
          onChange={(e) => f.setStartDate(e.target.value)}
          className="bg-transparent text-white text-xs outline-none [color-scheme:dark]"
        />
        <span className="text-white/30 text-xs">→</span>
        <input
          type="date"
          value={f.endDate}
          onChange={(e) => f.setEndDate(e.target.value)}
          className="bg-transparent text-white text-xs outline-none [color-scheme:dark]"
        />
      </div>

      {/* Presets */}
      <div className="flex items-center gap-1">
        {[
          { label: "Today", days: 0 },
          { label: "7d", days: 7 },
          { label: "30d", days: 30 },
          { label: "90d", days: 90 },
        ].map((p) => (
          <button
            key={p.label}
            onClick={() => f.setPreset(p.days)}
            className="px-2.5 py-1 text-[11px] text-white/50 hover:text-white hover:bg-white/5 rounded transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Compare Toggle */}
      <button
        onClick={() => f.setCompareEnabled(!f.compareEnabled)}
        className={`px-3 py-1.5 text-[11px] rounded-lg border transition-colors ${
          f.compareEnabled
            ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
            : "bg-white/5 border-white/10 text-white/40"
        }`}
      >
        Compare
      </button>

      {/* Compare dates */}
      {f.compareEnabled && (
        <div className="flex items-center gap-2 bg-blue-500/5 border border-blue-500/20 rounded-lg px-3 py-1.5">
          <input
            type="date"
            value={f.compareStart}
            onChange={(e) => f.setCompareStart(e.target.value)}
            className="bg-transparent text-blue-400 text-xs outline-none [color-scheme:dark]"
          />
          <span className="text-blue-400/30 text-xs">→</span>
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
        className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none ml-auto [color-scheme:dark]"
      >
        {portfolios.map((p) => (
          <option key={p} value={p} className="bg-[#0c0c14]">{p}</option>
        ))}
      </select>
    </div>
  );
}
