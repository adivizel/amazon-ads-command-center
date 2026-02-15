import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  trend?: "up" | "down" | null;
  trendLabel?: string;
  color?: "default" | "success" | "danger" | "warning";
}

const colorMap = {
  default: "text-foreground",
  success: "text-success",
  danger: "text-danger",
  warning: "text-warning",
};

export function KpiCard({ label, value, trend, trendLabel, color = "default" }: KpiCardProps) {
  return (
    <Card className="bg-card border-border hover:bg-card-hover transition-colors">
      <CardContent className="p-5">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
        <p className={`text-2xl font-bold ${colorMap[color]}`}>{value}</p>
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-xs ${trend === "up" ? "text-danger" : "text-success"}`}>
            {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
