import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = readFileSync(
  join(__dirname, '..', 'components', 'data-table.tsx'),
  'utf-8'
);

describe('DataTable premium styling', () => {
  it('has alternating row opacity for even rows', () => {
    assert.ok(src.includes('bg-white/[0.02]'), 'Should have bg-white/[0.02] for alternating rows');
  });

  it('has sticky header with proper background', () => {
    assert.ok(src.includes('sticky top-0'), 'thead should be sticky');
    assert.ok(src.includes('bg-[#08080d]'), 'Header should have #08080d background');
    assert.ok(src.includes('border-b border-white/5'), 'Header should have border-b border-white/5');
  });

  it('has sort direction chevron indicators', () => {
    assert.ok(src.includes('ChevronUp'), 'Should import ChevronUp for asc');
    assert.ok(src.includes('ChevronDown'), 'Should import ChevronDown for desc');
    assert.ok(src.includes('ChevronsUpDown'), 'Should import ChevronsUpDown for unsorted');
    assert.ok(src.includes('sort-asc'), 'Should have asc sort indicator testid');
    assert.ok(src.includes('sort-desc'), 'Should have desc sort indicator testid');
    assert.ok(src.includes('sort-none'), 'Should have unsorted indicator testid');
  });

  it('has hover effect on rows', () => {
    assert.ok(src.includes('hover:bg-white/[0.04]'), 'Rows should highlight on hover');
  });

  it('has horizontal scroll wrapper for mobile', () => {
    assert.ok(src.includes('overflow-x-auto'), 'Should have overflow-x-auto for horizontal scroll');
    assert.ok(src.includes('data-testid="data-table-scroll-wrapper"'), 'Scroll wrapper should have testid');
  });

  it('has header text styling - gray-400 uppercase text-xs', () => {
    assert.ok(src.includes('text-gray-400'), 'Header text should be gray-400');
    assert.ok(src.includes('uppercase'), 'Header text should be uppercase');
    assert.ok(src.includes('text-xs'), 'Header text should be text-xs');
  });

  it('has body text styling - text-gray-300', () => {
    assert.ok(src.includes('text-gray-300'), 'Body text should be gray-300');
  });

  it('uses ErrorState for empty state', () => {
    assert.ok(src.includes('ErrorState'), 'Should use ErrorState component');
    assert.ok(src.includes('./error-state'), 'Should import from error-state');
  });

  it('has glassmorphism wrapper styling', () => {
    assert.ok(src.includes('bg-[rgba(255,255,255,0.04)]'), 'Wrapper should have glass bg');
    assert.ok(src.includes('border-white/5'), 'Wrapper should have border-white/5');
  });

  it('has emerald accent on active sort indicators', () => {
    assert.ok(src.includes('text-emerald-400'), 'Active sort icons should be emerald');
  });
});
