import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const componentsDir = join(__dirname, "..", "components");

describe("PageHeader component", () => {
  const source = readFileSync(join(componentsDir, "page-header.tsx"), "utf-8");

  it("exports PageHeader function", () => {
    assert.ok(source.includes("export function PageHeader"));
  });

  it("renders title with correct typography classes", () => {
    assert.ok(source.includes("text-white"));
    assert.ok(source.includes("text-2xl"));
    assert.ok(source.includes("font-bold"));
  });

  it("renders subtitle with correct typography", () => {
    assert.ok(source.includes("text-gray-400"));
    assert.ok(source.includes("text-sm"));
  });

  it("has optional actions slot on the right side", () => {
    assert.ok(source.includes("actions"));
    assert.ok(source.includes("justify-between"));
  });

  it("has mb-8 spacing below header", () => {
    assert.ok(source.includes("mb-8"));
  });

  it("integrates Breadcrumb component", () => {
    assert.ok(source.includes("Breadcrumb"));
    assert.ok(source.includes("breadcrumbs"));
  });

  it("accepts optional breadcrumbs prop", () => {
    assert.ok(source.includes("breadcrumbs?"));
  });

  it("accepts optional subtitle prop", () => {
    assert.ok(source.includes("subtitle?"));
  });

  it("accepts optional actions prop", () => {
    assert.ok(source.includes("actions?"));
  });
});

describe("Breadcrumb component", () => {
  const source = readFileSync(join(componentsDir, "breadcrumb.tsx"), "utf-8");

  it("exports Breadcrumb function", () => {
    assert.ok(source.includes("export function Breadcrumb"));
  });

  it("exports BreadcrumbItem interface", () => {
    assert.ok(source.includes("export interface BreadcrumbItem"));
  });

  it("uses ChevronRight as separator", () => {
    assert.ok(source.includes("ChevronRight"));
  });

  it("styles last item differently (text-white)", () => {
    assert.ok(source.includes("isLast"));
    assert.ok(source.includes('text-white'));
  });

  it("styles non-last items with text-gray-500", () => {
    assert.ok(source.includes("text-gray-500"));
  });

  it("includes Home icon for first item", () => {
    assert.ok(source.includes("Home"));
  });

  it("has aria-label for accessibility", () => {
    assert.ok(source.includes('aria-label'));
  });

  it("supports links via href prop", () => {
    assert.ok(source.includes("item.href"));
    assert.ok(source.includes("Link"));
  });
});
