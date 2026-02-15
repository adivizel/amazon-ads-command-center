import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FRONTEND = join(__dirname, "..");

describe("US-015: Settings page", () => {
  const src = readFileSync(join(FRONTEND, "app/settings/page.tsx"), "utf-8");

  it("imports PageHeader", () => {
    assert.ok(src.includes("PageHeader"), "Should import PageHeader");
  });

  it("has breadcrumbs with Home > Settings", () => {
    assert.ok(src.includes('"Home"'), "Should have Home breadcrumb");
    assert.ok(src.includes('"Settings"'), "Should have Settings breadcrumb");
  });

  it("uses glassmorphism styling", () => {
    assert.ok(src.includes("rgba(255,255,255,0.04)"), "Should use glassmorphism bg");
    assert.ok(src.includes("border-white/5"), "Should use glass border");
    assert.ok(src.includes("rounded-2xl"), "Should use rounded-2xl");
  });

  it("renders PageHeader with title and subtitle", () => {
    assert.ok(src.includes('title="Settings"'), "Should have Settings title");
    assert.ok(src.includes("subtitle="), "Should have subtitle");
  });
});

describe("US-015: Analytics page", () => {
  const src = readFileSync(join(FRONTEND, "app/analytics/page.tsx"), "utf-8");

  it("imports PageHeader", () => {
    assert.ok(src.includes("PageHeader"), "Should import PageHeader");
  });

  it("has breadcrumbs with Home > Analytics", () => {
    assert.ok(src.includes('"Home"'), "Should have Home breadcrumb");
    assert.ok(src.includes('"Analytics"'), "Should have Analytics breadcrumb");
  });

  it("uses glassmorphism styling", () => {
    assert.ok(src.includes("rgba(255,255,255,0.04)"), "Should use glassmorphism bg");
    assert.ok(src.includes("border-white/5"), "Should use glass border");
    assert.ok(src.includes("rounded-2xl"), "Should use rounded-2xl");
  });

  it("imports LoadingSkeleton", () => {
    assert.ok(src.includes("LoadingSkeleton"), "Should import LoadingSkeleton");
  });

  it("renders PageHeader with title and subtitle", () => {
    assert.ok(src.includes('title="Analytics"'), "Should have Analytics title");
    assert.ok(src.includes("subtitle="), "Should have subtitle");
  });
});
