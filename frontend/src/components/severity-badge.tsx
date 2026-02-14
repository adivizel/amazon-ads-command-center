import { Badge } from "@/components/ui/badge";

const severityStyles: Record<string, string> = {
  critical: "bg-danger/15 text-danger border-danger/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  info: "bg-info/15 text-info border-info/30",
  low: "bg-muted text-muted-foreground border-border",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <Badge variant="outline" className={`text-xs ${severityStyles[severity] || severityStyles.low}`}>
      {severity}
    </Badge>
  );
}
