"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Analytics" },
];

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Analytics"
          subtitle="Performance analytics and insights"
          breadcrumbs={breadcrumbs}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <LoadingSkeleton key={i} variant="card" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Performance analytics and insights"
        breadcrumbs={breadcrumbs}
      />
      <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 transition-all duration-200 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
        <h2 className="text-sm font-semibold text-white mb-4">Overview</h2>
        <p className="text-sm text-gray-300">
          Analytics dashboard coming soon. This page will display performance trends,
          spend analysis, and optimization insights.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 transition-all duration-200 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
          <h2 className="text-sm font-semibold text-white mb-2">Spend Trends</h2>
          <p className="text-xs text-gray-500">Historical spend data visualization</p>
        </div>
        <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 transition-all duration-200 hover:scale-[1.02] hover:border-white/10 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
          <h2 className="text-sm font-semibold text-white mb-2">Performance Metrics</h2>
          <p className="text-xs text-gray-500">Key performance indicators over time</p>
        </div>
      </div>
    </div>
  );
}
