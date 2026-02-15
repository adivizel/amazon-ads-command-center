'use client';

import React from 'react';

type SkeletonVariant = 'card' | 'table-row' | 'text-line' | 'chart';

interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  count?: number;
  className?: string;
}

function SkeletonPulse({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-white/5 ${className}`}
    />
  );
}

function CardSkeleton() {
  return (
    <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6 space-y-4">
      <SkeletonPulse className="h-4 w-1/3" />
      <SkeletonPulse className="h-8 w-1/2" />
      <SkeletonPulse className="h-3 w-1/4" />
    </div>
  );
}

function TableRowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-white/5">
      <SkeletonPulse className="h-4 w-1/4" />
      <SkeletonPulse className="h-4 w-1/5" />
      <SkeletonPulse className="h-4 w-1/6" />
      <SkeletonPulse className="h-4 w-1/6" />
    </div>
  );
}

function TextLineSkeleton() {
  return <SkeletonPulse className="h-4 w-full" />;
}

function ChartSkeleton() {
  return (
    <div className="bg-[rgba(255,255,255,0.04)] border border-white/5 rounded-2xl p-6">
      <SkeletonPulse className="h-4 w-1/4 mb-4" />
      <SkeletonPulse className="h-48 w-full" />
    </div>
  );
}

const variantMap: Record<SkeletonVariant, React.FC> = {
  card: CardSkeleton,
  'table-row': TableRowSkeleton,
  'text-line': TextLineSkeleton,
  chart: ChartSkeleton,
};

export function LoadingSkeleton({ variant = 'text-line', count = 1, className = '' }: LoadingSkeletonProps) {
  const Component = variantMap[variant];
  return (
    <div className={`space-y-3 ${className}`} role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <Component key={i} />
      ))}
    </div>
  );
}

export default LoadingSkeleton;
