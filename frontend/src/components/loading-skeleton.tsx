"use client";

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-white/5 border border-white/10 p-5 animate-pulse">
          <div className="h-3 w-20 bg-white/10 rounded mb-3" />
          <div className="h-7 w-28 bg-white/10 rounded mb-2" />
          <div className="h-3 w-16 bg-white/10 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 8, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 animate-pulse">
      <div className="h-4 w-32 bg-white/10 rounded mb-4" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="h-4 bg-white/10 rounded flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <CardSkeleton count={4} />
      <TableSkeleton rows={8} cols={5} />
    </div>
  );
}
