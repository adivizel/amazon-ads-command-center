import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const layoutPath = join(__dirname, "..", "app", "layout.tsx");
const layoutSrc = readFileSync(layoutPath, "utf-8");

const sidebarPath = join(__dirname, "..", "components", "sidebar.tsx");
const sidebarSrc = readFileSync(sidebarPath, "utf-8");

describe("US-003: Root layout sidebar integration", () => {
  it("body background is #08080d", () => {
    assert.ok(layoutSrc.includes("bg-[#08080d]"), "body should have bg-[#08080d]");
  });

  it("main content has ml-0 for mobile", () => {
    assert.ok(layoutSrc.includes("ml-0"), "main should have ml-0 for mobile");
  });

  it("main content has md:ml-16 for tablet", () => {
    assert.ok(layoutSrc.includes("md:ml-16"), "main should have md:ml-16 for tablet (64px)");
  });

  it("main content has lg:ml-[260px] for desktop", () => {
    assert.ok(layoutSrc.includes("lg:ml-[260px]"), "main should have lg:ml-[260px] for desktop");
  });

  it("main content has margin transition", () => {
    assert.ok(layoutSrc.includes("transition-[margin]"), "main should have smooth margin transition");
  });

  it("sidebar has mobile overlay backdrop", () => {
    assert.ok(sidebarSrc.includes("bg-black/60"), "sidebar should have overlay backdrop for mobile");
    assert.ok(sidebarSrc.includes("fixed inset-0"), "overlay should be fixed and cover full screen");
  });

  it("no duplicate navigation - single Sidebar import", () => {
    const sidebarImports = layoutSrc.match(/import.*Sidebar/g);
    assert.equal(sidebarImports?.length, 1, "should have exactly one Sidebar import");
  });

  it("layout imports Sidebar component", () => {
    assert.ok(layoutSrc.includes('<Sidebar'), "layout should render Sidebar component");
  });

  it("mobile hamburger button exists in sidebar (not layout)", () => {
    assert.ok(!layoutSrc.includes("hamburger"), "layout should not have its own hamburger");
    assert.ok(sidebarSrc.includes("Open navigation"), "sidebar should have mobile hamburger");
  });
});
