import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const errorStatePath = join(__dirname, '..', 'components', 'error-state.tsx');
const errorStateSrc = readFileSync(errorStatePath, 'utf-8');

const errorBoundaryPath = join(__dirname, '..', 'components', 'error-boundary.tsx');
const errorBoundarySrc = readFileSync(errorBoundaryPath, 'utf-8');

describe('ErrorState component', () => {
  it('exports ErrorState function', () => {
    assert.ok(errorStateSrc.includes('export function ErrorState'));
  });

  it('has role="alert" for accessibility', () => {
    assert.ok(errorStateSrc.includes('role="alert"'));
  });

  it('uses AlertCircle icon from lucide-react', () => {
    assert.ok(errorStateSrc.includes("from 'lucide-react'"));
    assert.ok(errorStateSrc.includes('AlertCircle'));
  });

  it('has error icon with red styling', () => {
    assert.ok(errorStateSrc.includes('text-red-400'));
    assert.ok(errorStateSrc.includes('bg-red-500/10'));
  });

  it('displays message text', () => {
    assert.ok(errorStateSrc.includes('{message}'));
  });

  it('has retry button with emerald accent', () => {
    assert.ok(errorStateSrc.includes('bg-emerald-600'));
    assert.ok(errorStateSrc.includes('onRetry'));
    assert.ok(errorStateSrc.includes('Try Again'));
  });

  it('retry button calls onRetry callback', () => {
    assert.ok(errorStateSrc.includes('onClick={onRetry}'));
  });

  it('uses glassmorphism card styling', () => {
    assert.ok(errorStateSrc.includes('bg-[rgba(255,255,255,0.04)]'));
    assert.ok(errorStateSrc.includes('rounded-2xl'));
  });
});

describe('ErrorBoundary component', () => {
  it('exports ErrorBoundary class', () => {
    assert.ok(errorBoundarySrc.includes('export class ErrorBoundary'));
  });

  it('uses ErrorState for fallback UI', () => {
    assert.ok(errorBoundarySrc.includes("from './error-state'"));
    assert.ok(errorBoundarySrc.includes('<ErrorState'));
  });

  it('has getDerivedStateFromError', () => {
    assert.ok(errorBoundarySrc.includes('getDerivedStateFromError'));
  });

  it('has retry handler that resets error state', () => {
    assert.ok(errorBoundarySrc.includes('handleRetry'));
    assert.ok(errorBoundarySrc.includes('hasError: false'));
  });
});
