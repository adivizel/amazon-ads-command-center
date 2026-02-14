const BASE = "";

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store", ...options });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fmtCurrency(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function fmtNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString("en-US");
}

export function fmtPercent(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return `${n.toFixed(1)}%`;
}

export function fmtRoas(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return `${n.toFixed(2)}x`;
}

export function acosColor(acos: number, target: number = 25): string {
  if (acos <= target) return "text-emerald-400";
  if (acos <= target * 1.2) return "text-amber-400";
  return "text-red-400";
}

export function acosBgColor(acos: number, target: number = 25): string {
  if (acos <= target) return "bg-emerald-500/15";
  if (acos <= target * 1.2) return "bg-amber-500/15";
  return "bg-red-500/15";
}

export function changeArrow(change: number | null | undefined): { icon: "up" | "down" | null; color: string } {
  if (change === null || change === undefined || change === 0) return { icon: null, color: "" };
  // For ACoS, up is bad. For Sales/Orders, up is good. Caller decides.
  return change > 0 ? { icon: "up", color: "" } : { icon: "down", color: "" };
}

export function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function getDefaultDates() {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 30);
  const compareEnd = new Date(start);
  compareEnd.setDate(compareEnd.getDate() - 1);
  const compareStart = new Date(compareEnd);
  compareStart.setDate(compareStart.getDate() - 30);
  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
    compareStart: formatDate(compareStart),
    compareEnd: formatDate(compareEnd),
  };
}
