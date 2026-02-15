import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const componentPath = join(__dirname, '..', 'components', 'loading-skeleton.tsx');
const src = readFileSync(componentPath, 'utf-8');

describe('LoadingSkeleton component', () => {
  it('exports LoadingSkeleton function', () => {
    assert.ok(src.includes('export function LoadingSkeleton'));
  });

  it('has animate-pulse for shimmer effect', () => {
    assert.ok(src.includes('animate-pulse'));
  });

  it('uses bg-white/5 for skeleton bars', () => {
    assert.ok(src.includes('bg-white/5'));
  });

  it('has card variant with glassmorphism styling', () => {
    assert.ok(src.includes('CardSkeleton'));
    assert.ok(src.includes('bg-[rgba(255,255,255,0.04)]'));
    assert.ok(src.includes('border-white/5'));
    assert.ok(src.includes('rounded-2xl'));
  });

  it('has table-row variant', () => {
    assert.ok(src.includes('TableRowSkeleton'));
    assert.ok(src.includes("'table-row'"));
  });

  it('has text-line variant', () => {
    assert.ok(src.includes('TextLineSkeleton'));
    assert.ok(src.includes("'text-line'"));
  });

  it('has chart variant', () => {
    assert.ok(src.includes('ChartSkeleton'));
  });

  it('has role="status" for accessibility', () => {
    assert.ok(src.includes('role="status"'));
  });

  it('supports count prop for multiple skeletons', () => {
    assert.ok(src.includes('count'));
    assert.ok(src.includes('Array.from'));
  });
});
