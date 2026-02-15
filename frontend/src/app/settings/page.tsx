"use client";

import { PageHeader } from "@/components/page-header";

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Settings" },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Configure your Amazon Ads Command Center preferences"
        breadcrumbs={breadcrumbs}
      />
      <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 max-w-xl transition-all duration-200 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
        <h2 className="text-sm font-semibold text-white mb-4">ACoS Target</h2>
        <div className="flex items-center gap-3">
          <input
            type="number"
            defaultValue={25}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white w-24 outline-none focus:border-emerald-500/50"
          />
          <span className="text-xs text-gray-500">%</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">Used for color coding across all tables</p>
      </div>
      <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 max-w-xl transition-all duration-200 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
        <h2 className="text-sm font-semibold text-white mb-4">API Connection</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-gray-300">Connected to localhost:8000</span>
        </div>
      </div>
    </div>
  );
}
