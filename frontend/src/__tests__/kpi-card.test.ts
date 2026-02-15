import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const componentPath = join(__dirname, "..", "components", "kpi-card.tsx");
const source = readFileSync(componentPath, "utf-8");

describe("KpiCard component", () => {
  it("uses glassmorphism background style", () => {
    assert.ok(source.includes("bg-[rgba(255,255,255,0.04)]"), "Should have glassmorphism bg");
  });

  it("uses border-white/5 border", () => {
    assert.ok(source.includes("border-white/5"), "Should have border-white/5");
  });

  it("uses rounded-2xl", () => {
    assert.ok(source.includes("rounded-2xl"), "Should have rounded-2xl");
  });

  it("has hover scale effect", () => {
    assert.ok(source.includes("hover:scale-[1.02]"), "Should scale on hover");
  });

  it("has hover border glow", () => {
    assert.ok(source.includes("hover:border-white/10"), "Should have border glow on hover");
  });

  it("has smooth transition", () => {
    assert.ok(source.includes("transition-all"), "Should have transition-all");
    assert.ok(source.includes("duration-200"), "Should have duration-200");
  });

  it("exports KpiCard component", () => {
    assert.ok(source.includes("export function KpiCard"), "Should export KpiCard");
  });

  it("accepts all required props (label, value, change, invertChange)", () => {
    assert.ok(source.includes("label:"), "Should accept label prop");
    assert.ok(source.includes("value:"), "Should accept value prop");
    assert.ok(source.includes("change?:"), "Should accept change prop");
    assert.ok(source.includes("invertChange?:"), "Should accept invertChange prop");
  });

  it("uses emerald for positive changes", () => {
    assert.ok(source.includes("text-emerald-400"), "Should use emerald for positive");
  });

  it("uses red for negative changes", () => {
    assert.ok(source.includes("text-red-400"), "Should use red for negative");
  });
});
