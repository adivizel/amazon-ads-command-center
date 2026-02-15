import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

const APP_DIR = path.resolve(__dirname, "../app");
const COMPONENTS_DIR = path.resolve(__dirname, "../components");

describe("US-017: Responsive layout polish", () => {
  describe("KPI card grids use responsive breakpoints", () => {
    const pagesToCheck = [
      "page.tsx",
      "campaigns/page.tsx",
      "campaigns/[id]/page.tsx",
      "portfolios/[family]/page.tsx",
    ];

    for (const page of pagesToCheck) {
      it(`${page} has mobile-first grid (grid-cols-1)`, () => {
        const content = fs.readFileSync(path.join(APP_DIR, page), "utf-8");
        // Should have grid-cols-1 for mobile
        const gridLines = content
          .split("\n")
          .filter((l) => l.includes("grid") && l.includes("KpiCard") === false && l.includes("grid-cols-"));
        
        const hasResponsiveGrid = gridLines.some(
          (l) => l.includes("grid-cols-1") || l.includes("sm:grid-cols-2")
        );
        assert.ok(
          hasResponsiveGrid,
          `${page} should have responsive grid with grid-cols-1 or sm:grid-cols-2`
        );
      });
    }
  });

  describe("No fixed grid-cols without responsive prefix on KPI grids", () => {
    const pagesToCheck = [
      "page.tsx",
      "campaigns/page.tsx",
      "campaigns/[id]/page.tsx",
      "portfolios/[family]/page.tsx",
    ];

    for (const page of pagesToCheck) {
      it(`${page} does not use bare grid-cols-4/6 for KPI cards`, () => {
        const content = fs.readFileSync(path.join(APP_DIR, page), "utf-8");
        const lines = content.split("\n");
        for (const line of lines) {
          if (line.includes("KpiCard")) continue;
          // A bare grid-cols-6 without any responsive prefix before it means no mobile breakpoint
          if (line.includes("grid-cols-6") && !line.includes("sm:grid-cols") && !line.includes("xl:grid-cols-6")) {
            // This would be a non-responsive 6-col grid
            if (line.includes("grid grid-cols-6") && !line.includes("grid-cols-1")) {
              assert.fail(`${page} has non-responsive grid-cols-6: ${line.trim()}`);
            }
          }
        }
      });
    }
  });

  describe("Tables have overflow-x-auto wrappers", () => {
    const pagesWithTables = [
      "decision-log/page.tsx",
      "targeting/page.tsx",
      "harvest/page.tsx",
      "negatives/page.tsx",
    ];

    for (const page of pagesWithTables) {
      it(`${page} wraps table in overflow-x-auto`, () => {
        const content = fs.readFileSync(path.join(APP_DIR, page), "utf-8");
        assert.ok(
          content.includes("overflow-x-auto"),
          `${page} should have overflow-x-auto wrapper for tables`
        );
      });
    }
  });

  it("DataTable component has overflow-x-auto", () => {
    const content = fs.readFileSync(
      path.join(COMPONENTS_DIR, "data-table.tsx"),
      "utf-8"
    );
    assert.ok(content.includes("overflow-x-auto"));
  });

  describe("Layout has proper responsive setup", () => {
    it("main element has min-w-0 to prevent flex overflow", () => {
      const content = fs.readFileSync(path.join(APP_DIR, "layout.tsx"), "utf-8");
      assert.ok(content.includes("min-w-0"));
    });

    it("main element has overflow-x-hidden", () => {
      const content = fs.readFileSync(path.join(APP_DIR, "layout.tsx"), "utf-8");
      assert.ok(content.includes("overflow-x-hidden"));
    });

    it("main has responsive padding (p-4 sm:p-6)", () => {
      const content = fs.readFileSync(path.join(APP_DIR, "layout.tsx"), "utf-8");
      assert.ok(content.includes("p-4 sm:p-6") || content.includes("p-4") && content.includes("sm:p-6"));
    });

    it("sidebar margins are responsive (ml-0 md:ml-16 lg:ml-[260px])", () => {
      const content = fs.readFileSync(path.join(APP_DIR, "layout.tsx"), "utf-8");
      assert.ok(content.includes("ml-0"));
      assert.ok(content.includes("md:ml-16"));
      assert.ok(content.includes("lg:ml-[260px]"));
    });
  });
});
