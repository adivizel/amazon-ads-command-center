interface StatPillProps {
  label: string;
  value: string | number;
  color?: "blue" | "emerald" | "amber" | "red" | "purple" | "default";
}

const colorStyles: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  default: "bg-white/[0.06] text-white/60 border-white/[0.08]",
};

export function StatPill({ label, value, color = "default" }: StatPillProps) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium ${colorStyles[color]}`}>
      <span className="opacity-60">{label}</span>
      <span className="font-bold tabular-nums">{value}</span>
    </div>
  );
}
