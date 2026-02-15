import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, '..', 'app', 'globals.css'), 'utf-8');

describe('Design Tokens - US-001', () => {
  it('has --background set to #08080d', () => {
    assert.ok(css.includes('--background: #08080d'), '--background should be #08080d');
  });

  it('has .glass-card with correct styles', () => {
    assert.ok(css.includes('.glass-card'), '.glass-card class should exist');
    assert.ok(css.includes('rgba(255, 255, 255, 0.04)'), 'glass-card should have correct bg');
    assert.ok(css.includes('rgba(255, 255, 255, 0.05)'), 'glass-card should have border-white/5');
    assert.ok(css.includes('border-radius: 1rem'), 'glass-card should have rounded-2xl');
  });

  it('has success/warning/danger color variables', () => {
    assert.ok(css.includes('--color-success:'), 'success color should be defined');
    assert.ok(css.includes('--color-warning:'), 'warning color should be defined');
    assert.ok(css.includes('--color-danger:'), 'danger color should be defined');
  });

  it('has hover animation class with scale and glow', () => {
    assert.ok(css.includes('.glass-card-hover:hover'), 'hover class should exist');
    assert.ok(css.includes('scale(1.02)'), 'hover should scale');
    assert.ok(css.includes('box-shadow'), 'hover should have glow');
  });

  it('has text hierarchy classes', () => {
    assert.ok(css.includes('.text-heading'), 'text-heading should exist');
    assert.ok(css.includes('.text-body'), 'text-body should exist');
    assert.ok(css.includes('.text-secondary'), 'text-secondary should exist');
  });
});
