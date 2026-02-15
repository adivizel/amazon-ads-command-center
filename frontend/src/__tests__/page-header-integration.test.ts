import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');

describe('US-010: PageHeader and breadcrumbs on Dashboard and Portfolios pages', () => {
  const dashboardSrc = fs.readFileSync(join(ROOT, 'app/page.tsx'), 'utf-8');
  const familySrc = fs.readFileSync(join(ROOT, 'app/portfolios/[family]/page.tsx'), 'utf-8');

  describe('Dashboard page', () => {
    it('imports PageHeader component', () => {
      assert.ok(dashboardSrc.includes('PageHeader'), 'Dashboard should import PageHeader');
    });

    it('renders PageHeader with title "Dashboard"', () => {
      assert.ok(dashboardSrc.includes('title="Dashboard"'), 'Should have title="Dashboard"');
    });

    it('renders PageHeader with subtitle', () => {
      assert.ok(
        dashboardSrc.includes('Overview of your Amazon Ads performance'),
        'Should have subtitle about Amazon Ads performance'
      );
    });

    it('has breadcrumb with Home', () => {
      assert.ok(dashboardSrc.includes('label: "Home"'), 'Should have Home breadcrumb');
    });

    it('imports LoadingSkeleton', () => {
      assert.ok(dashboardSrc.includes('LoadingSkeleton'), 'Should import LoadingSkeleton');
    });

    it('uses LoadingSkeleton in loading state', () => {
      // The loading block should use LoadingSkeleton variant="card"
      assert.ok(dashboardSrc.includes('variant="card"'), 'Should use card skeleton variant in loading state');
      assert.ok(dashboardSrc.includes('variant="table-row"'), 'Should use table-row skeleton variant in loading state');
    });

    it('shows PageHeader even during loading', () => {
      // Check that PageHeader appears in the loading block (before the main return)
      const loadingBlock = dashboardSrc.split('if (loading)')[1]?.split('return (')[1]?.split(');')[0] || '';
      assert.ok(loadingBlock.includes('PageHeader'), 'Should show PageHeader during loading state');
    });
  });

  describe('Portfolios family page', () => {
    it('imports PageHeader component', () => {
      assert.ok(familySrc.includes('PageHeader'), 'Family page should import PageHeader');
    });

    it('imports LoadingSkeleton component', () => {
      assert.ok(familySrc.includes('LoadingSkeleton'), 'Family page should import LoadingSkeleton');
    });

    it('has dynamic title from family name', () => {
      assert.ok(familySrc.includes('title={familyName}'), 'Should use dynamic familyName as title');
    });

    it('has breadcrumbs with Home > Portfolios > [Family]', () => {
      assert.ok(familySrc.includes('label: "Home"'), 'Should have Home in breadcrumbs');
      assert.ok(familySrc.includes('label: "Portfolios"'), 'Should have Portfolios in breadcrumbs');
      assert.ok(familySrc.includes('label: familyName'), 'Should have dynamic family name in breadcrumbs');
    });

    it('uses glassmorphism KPI cards', () => {
      assert.ok(familySrc.includes('KpiCard'), 'Should use KpiCard components');
    });

    it('uses LoadingSkeleton in loading state', () => {
      assert.ok(familySrc.includes('variant="card"'), 'Should use card skeleton');
      assert.ok(familySrc.includes('variant="table-row"'), 'Should use table-row skeleton');
    });
  });
});
