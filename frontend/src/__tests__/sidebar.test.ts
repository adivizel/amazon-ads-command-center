import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

const sidebarPath = path.resolve(__dirname, "../components/sidebar.tsx");
const layoutPath = path.resolve(__dirname, "../app/layout.tsx");
const sidebarSrc = fs.readFileSync(sidebarPath, "utf-8");
const layoutSrc = fs.readFileSync(layoutPath, "utf-8");

describe("US-002: Sidebar component", () => {
  it("exports navItems with 10 items", () => {
    // Count nav item objects in the exported array
    const matches = sidebarSrc.match(/\{ href:/g);
    assert.equal(matches?.length, 10, "Should have 10 nav items");
  });

  it("includes all required nav labels", () => {
    const labels = [
      "Dashboard", "Portfolios", "Campaigns", "Targeting", "Search Terms",
      "Recommendations", "Negatives", "Harvest", "Decision Log", "Settings",
    ];
    for (const label of labels) {
      assert.ok(sidebarSrc.includes(`"${label}"`), `Missing nav label: ${label}`);
    }
  });

  it("imports all required Lucide icons", () => {
    const icons = [
      "LayoutDashboard", "Briefcase", "Megaphone", "Target", "Search",
      "Lightbulb", "Ban", "Sprout", "ClipboardList", "Settings",
    ];
    for (const icon of icons) {
      assert.ok(sidebarSrc.includes(icon), `Missing icon import: ${icon}`);
    }
  });

  it("has Dr. Brace branding with Zap icon", () => {
    assert.ok(sidebarSrc.includes("Dr. Brace"), "Missing Dr. Brace branding");
    assert.ok(sidebarSrc.includes("Zap"), "Missing Zap icon");
  });

  it("has Phase 1 Observer Mode badge", () => {
    assert.ok(sidebarSrc.includes("Observer Mode"), "Missing Observer Mode badge");
  });

  it("has active page indicator with emerald/teal gradient", () => {
    assert.ok(sidebarSrc.includes("emerald"), "Missing emerald accent");
    assert.ok(sidebarSrc.includes("teal"), "Missing teal accent");
  });

  it("desktop sidebar is 260px", () => {
    assert.ok(sidebarSrc.includes("w-[260px]"), "Missing 260px width");
  });

  it("tablet sidebar is icon-only (64px/w-16)", () => {
    assert.ok(sidebarSrc.includes("w-16"), "Missing w-16 for tablet");
  });

  it("has mobile hamburger toggle", () => {
    assert.ok(sidebarSrc.includes("Menu"), "Missing Menu/hamburger icon");
    assert.ok(sidebarSrc.includes("mobileOpen"), "Missing mobile state management");
  });

  it("layout has responsive margin classes", () => {
    assert.ok(layoutSrc.includes("md:ml-16"), "Missing tablet margin");
    assert.ok(layoutSrc.includes("lg:ml-[260px]"), "Missing desktop margin");
  });
});
