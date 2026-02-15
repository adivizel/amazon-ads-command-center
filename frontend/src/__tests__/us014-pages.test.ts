import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pagesDir = join(__dirname, "..", "app");

describe("US-014: Negatives, Harvest, Decision Log pages", () => {
  let negativesSource: string;
  let harvestSource: string;
  let decisionLogSource: string;

  before(() => {
    negativesSource = readFileSync(join(pagesDir, "negatives", "page.tsx"), "utf-8");
    harvestSource = readFileSync(join(pagesDir, "harvest", "page.tsx"), "utf-8");
    decisionLogSource = readFileSync(join(pagesDir, "decision-log", "page.tsx"), "utf-8");
  });

  describe("Negatives page", () => {
    it("imports PageHeader", () => {
      assert.ok(negativesSource.includes("PageHeader"));
    });
    it("has correct breadcrumbs", () => {
      assert.ok(negativesSource.includes('"Home"'));
      assert.ok(negativesSource.includes('"Negatives"'));
    });
    it("has glassmorphism styling", () => {
      assert.ok(negativesSource.includes("rgba(255,255,255,0.04)"));
      assert.ok(negativesSource.includes("border-white/5"));
      assert.ok(negativesSource.includes("rounded-2xl"));
    });
    it("has loading skeleton", () => {
      assert.ok(negativesSource.includes("LoadingSkeleton"));
    });
    it("has error state", () => {
      assert.ok(negativesSource.includes("ErrorState"));
    });
  });

  describe("Harvest page", () => {
    it("imports PageHeader", () => {
      assert.ok(harvestSource.includes("PageHeader"));
    });
    it("has correct breadcrumbs", () => {
      assert.ok(harvestSource.includes('"Home"'));
      assert.ok(harvestSource.includes('"Harvest"'));
    });
    it("has glassmorphism styling", () => {
      assert.ok(harvestSource.includes("rgba(255,255,255,0.04)"));
      assert.ok(harvestSource.includes("border-white/5"));
      assert.ok(harvestSource.includes("rounded-2xl"));
    });
    it("has loading skeleton", () => {
      assert.ok(harvestSource.includes("LoadingSkeleton"));
    });
    it("has error state", () => {
      assert.ok(harvestSource.includes("ErrorState"));
    });
  });

  describe("Decision Log page", () => {
    it("imports PageHeader", () => {
      assert.ok(decisionLogSource.includes("PageHeader"));
    });
    it("has correct breadcrumbs", () => {
      assert.ok(decisionLogSource.includes('"Home"'));
      assert.ok(decisionLogSource.includes('"Decision Log"'));
    });
    it("has glassmorphism styling", () => {
      assert.ok(decisionLogSource.includes("rgba(255,255,255,0.04)"));
      assert.ok(decisionLogSource.includes("border-white/5"));
      assert.ok(decisionLogSource.includes("rounded-2xl"));
    });
    it("has loading skeleton", () => {
      assert.ok(decisionLogSource.includes("LoadingSkeleton"));
    });
    it("has error state", () => {
      assert.ok(decisionLogSource.includes("ErrorState"));
    });
  });

  describe("All pages have table styling", () => {
    it("negatives has alternating rows", () => {
      assert.ok(negativesSource.includes('bg-white/[0.01]'));
    });
    it("harvest has alternating rows", () => {
      assert.ok(harvestSource.includes('bg-white/[0.01]'));
    });
    it("decision log has alternating rows", () => {
      assert.ok(decisionLogSource.includes('bg-white/[0.01]'));
    });
  });
});
