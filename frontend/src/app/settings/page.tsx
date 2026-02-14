"use client";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Settings</h1>
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6 max-w-xl">
        <h2 className="text-sm font-semibold mb-4">ACoS Target</h2>
        <div className="flex items-center gap-3">
          <input
            type="number"
            defaultValue={25}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white w-24 outline-none focus:border-blue-500/50"
          />
          <span className="text-xs text-white/40">%</span>
        </div>
        <p className="text-xs text-white/30 mt-2">Used for color coding across all tables</p>
      </div>
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6 max-w-xl">
        <h2 className="text-sm font-semibold mb-4">API Connection</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-white/60">Connected to localhost:8000</span>
        </div>
      </div>
    </div>
  );
}
