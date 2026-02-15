import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const frontendSrc = join(__dirname, '..');

describe('US-011: Campaigns page styling', () => {
  const campaignsPage = readFileSync(join(frontendSrc, 'app/campaigns/page.tsx'), 'utf-8');
  const campaignDetailPage = readFileSync(join(frontendSrc, 'app/campaigns/[id]/page.tsx'), 'utf-8');

  describe('Campaigns list page', () => {
    it('imports PageHeader component', () => {
      assert.ok(campaignsPage.includes('import { PageHeader }'), 'Should import PageHeader');
    });

    it('renders PageHeader with title Campaigns', () => {
      assert.ok(campaignsPage.includes('title="Campaigns"'), 'Should have title Campaigns');
    });

    it('has breadcrumb with Home > Campaigns', () => {
      assert.ok(campaignsPage.includes('label: "Home"'), 'Should have Home breadcrumb');
      assert.ok(campaignsPage.includes('label: "Campaigns"'), 'Should have Campaigns breadcrumb');
    });

    it('imports LoadingSkeleton', () => {
      assert.ok(campaignsPage.includes('import { LoadingSkeleton }'), 'Should import LoadingSkeleton');
    });

    it('uses LoadingSkeleton for loading state', () => {
      assert.ok(campaignsPage.includes('<LoadingSkeleton'), 'Should use LoadingSkeleton');
    });

    it('imports KpiCard', () => {
      assert.ok(campaignsPage.includes('import { KpiCard }'), 'Should import KpiCard');
    });

    it('renders KPI cards', () => {
      assert.ok(campaignsPage.includes('<KpiCard'), 'Should render KpiCard components');
    });

    it('uses DataTable component', () => {
      assert.ok(campaignsPage.includes('<DataTable'), 'Should use DataTable');
    });
  });

  describe('Campaign detail page', () => {
    it('imports PageHeader component', () => {
      assert.ok(campaignDetailPage.includes('import { PageHeader }'), 'Should import PageHeader');
    });

    it('has dynamic title from campaign name', () => {
      assert.ok(campaignDetailPage.includes('title={'), 'Should have dynamic title');
      assert.ok(campaignDetailPage.includes('campaignName'), 'Should use campaignName');
    });

    it('has full breadcrumb path Home > Campaigns > [Name]', () => {
      assert.ok(campaignDetailPage.includes('label: "Home"'), 'Should have Home breadcrumb');
      assert.ok(campaignDetailPage.includes('label: "Campaigns"'), 'Should have Campaigns breadcrumb');
      assert.ok(campaignDetailPage.includes('href: "/campaigns"'), 'Campaigns breadcrumb should link');
    });

    it('uses glassmorphism KpiCard', () => {
      assert.ok(campaignDetailPage.includes('<KpiCard'), 'Should render KpiCard');
    });

    it('uses LoadingSkeleton', () => {
      assert.ok(campaignDetailPage.includes('<LoadingSkeleton'), 'Should use LoadingSkeleton');
    });

    it('uses DataTable for targeting data', () => {
      assert.ok(campaignDetailPage.includes('<DataTable'), 'Should use DataTable');
    });
  });
});
