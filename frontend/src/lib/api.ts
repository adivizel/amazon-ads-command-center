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
  return `${(n * 100).toFixed(1)}%`;
}

export function cpaColor(cpa: number, target: number): "success" | "danger" | "warning" {
  if (cpa <= target) return "success";
  if (cpa <= target * 1.5) return "warning";
  return "danger";
}

export function cpaColorClass(cpa: number, target: number): string {
  if (cpa <= target) return "text-success";
  if (cpa <= target * 1.5) return "text-warning";
  return "text-danger";
}

export function fmtRoas(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return `${n.toFixed(2)}x`;
}

export function getDefaultDates(): { startDate: string; endDate: string; compareStart: string; compareEnd: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  const compEnd = new Date(start);
  compEnd.setDate(compEnd.getDate() - 1);
  const compStart = new Date(compEnd);
  compStart.setDate(compStart.getDate() - 30);
  return {
    startDate: start.toISOString().split("T")[0],
    endDate: end.toISOString().split("T")[0],
    compareStart: compStart.toISOString().split("T")[0],
    compareEnd: compEnd.toISOString().split("T")[0],
  };
}
