export function HealthDot({ health }: { health: string }) {
  const colors: Record<string, string> = {
    healthy: "bg-success",
    good: "bg-success",
    warning: "bg-warning",
    critical: "bg-danger",
  };

  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${colors[health] || "bg-muted-foreground"}`}
    />
  );
}
