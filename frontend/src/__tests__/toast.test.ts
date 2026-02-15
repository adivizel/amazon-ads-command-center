import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const toastPath = join(__dirname, '..', 'components', 'toast.tsx');
const toastSrc = readFileSync(toastPath, 'utf-8');
const globalsPath = join(__dirname, '..', 'app', 'globals.css');
const globalsSrc = readFileSync(globalsPath, 'utf-8');
const layoutPath = join(__dirname, '..', 'app', 'layout.tsx');
const layoutSrc = readFileSync(layoutPath, 'utf-8');

describe('US-009: Toast notification system', () => {
  it('exports ToastProvider component', () => {
    assert.ok(toastSrc.includes('export function ToastProvider'));
  });

  it('exports useToast hook', () => {
    assert.ok(toastSrc.includes('export function useToast'));
  });

  it('supports success variant with emerald styling', () => {
    assert.ok(toastSrc.includes('success'));
    assert.ok(toastSrc.includes('emerald'));
  });

  it('supports error variant with red styling', () => {
    assert.ok(toastSrc.includes('error'));
    assert.ok(toastSrc.includes('text-red-400'));
  });

  it('supports warning variant with amber styling', () => {
    assert.ok(toastSrc.includes('warning'));
    assert.ok(toastSrc.includes('text-amber-400'));
  });

  it('supports info variant with blue styling', () => {
    assert.ok(toastSrc.includes('info'));
    assert.ok(toastSrc.includes('text-blue-400'));
  });

  it('auto-dismisses after 4 seconds by default', () => {
    assert.ok(toastSrc.includes('4000'));
  });

  it('positions toasts in bottom-right corner', () => {
    assert.ok(toastSrc.includes('bottom-4'));
    assert.ok(toastSrc.includes('right-4'));
  });

  it('uses glassmorphism styling', () => {
    assert.ok(toastSrc.includes('backdrop-blur'));
    assert.ok(toastSrc.includes('bg-[rgba(255,255,255,0.06)]'));
  });

  it('has slide-in animation defined in globals.css', () => {
    assert.ok(globalsSrc.includes('slide-in-right'));
    assert.ok(globalsSrc.includes('@keyframes slide-in-right'));
  });

  it('has dismiss button', () => {
    assert.ok(toastSrc.includes('Dismiss'));
  });

  it('ToastProvider is integrated in layout.tsx', () => {
    assert.ok(layoutSrc.includes('ToastProvider'));
    assert.ok(layoutSrc.includes("from \"@/components/toast\"") || layoutSrc.includes("from '@/components/toast'"));
  });

  it('uses role="alert" for accessibility', () => {
    assert.ok(toastSrc.includes('role="alert"'));
  });

  it('exports ToastVariant type', () => {
    assert.ok(toastSrc.includes('export type ToastVariant'));
  });
});
