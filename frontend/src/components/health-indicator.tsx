interface HealthIndicatorProps {
  status: "healthy" | "warning" | "critical" | "good" | string;
  label?: string;
  showLabel?: boolean;
}

const statusConfig: Record<string, { color: string; label: string }> = {
  healthy: { color: "bg-emerald-400", label: "Healthy" },
  good: { color: "bg-emerald-400", label: "Good" },
  warning: { color: "bg-amber-400", label: "Warning" },
  critical: { color: "bg-red-400", label: "Critical" },
};

export function HealthIndicator({ status, label, showLabel = true }: HealthIndicatorProps) {
  const config = statusConfig[status] || { color: "bg-white/20", label: status };
  
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-full ${config.color} shadow-sm`} />
      {showLabel && (
        <span className="text-[11px] text-white/50">{label || config.label}</span>
      )}
    </span>
  );
}
