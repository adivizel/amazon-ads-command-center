import { Badge } from "@/components/ui/badge";

const typeStyles: Record<string, string> = {
  SP: "bg-purple/15 text-purple border-purple/30",
  SB: "bg-info/15 text-info border-info/30",
  SBV: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  SD: "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

export function CampaignTypeBadge({ type }: { type: string }) {
  return (
    <Badge variant="outline" className={`text-xs font-medium ${typeStyles[type] || "bg-muted text-muted-foreground"}`}>
      {type}
    </Badge>
  );
}
