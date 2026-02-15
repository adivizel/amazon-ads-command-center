import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const source = readFileSync(join(__dirname, 'PricingSection.tsx'), 'utf-8');

describe('PricingSection', () => {
  it('has id="pricing"', () => {
    assert.ok(source.includes('id="pricing"'));
  });

  it('shows $39.99 price', () => {
    assert.ok(source.includes('$39.99'));
  });

  it('shows $69.99 price', () => {
    assert.ok(source.includes('$69.99'));
  });

  it('shows $89.99 price', () => {
    assert.ok(source.includes('$89.99'));
  });

  it('shows +$9.99 shipping for tier 1', () => {
    assert.ok(source.includes('+$9.99 shipping'));
  });

  it('shows FREE shipping for tiers 2 and 3', () => {
    assert.ok(source.includes('FREE shipping'));
  });

  it('has MOST POPULAR badge', () => {
    assert.ok(source.includes('MOST POPULAR'));
  });

  it('has BEST VALUE badge', () => {
    assert.ok(source.includes('BEST VALUE'));
  });

  it('links to Amazon with ASIN B09F6SNKT4', () => {
    assert.ok(source.includes('B09F6SNKT4'));
  });

  it('exports default function', () => {
    assert.ok(source.includes('export default function PricingSection'));
  });
});
