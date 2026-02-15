import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const source = readFileSync(join(__dirname, "Features.tsx"), "utf-8");

describe("FeaturesSection", () => {
  it("renders at least 5 product features", () => {
    const featureMatches = source.match(/title:\s*"/g);
    assert.ok(featureMatches && featureMatches.length >= 5, "Should have at least 5 features");
  });

  it("includes StabiliFlex Technology prominently", () => {
    assert.ok(source.includes("StabiliFlex"), "Should mention StabiliFlex");
    // Check for the hero callout section
    assert.ok(source.includes("StabiliFlex™ Technology"), "Should have StabiliFlex™ Technology title");
  });

  it("has a dedicated StabiliFlex callout block", () => {
    assert.ok(source.includes("brand-gold"), "Should use gold branding for StabiliFlex callout");
    assert.ok(source.includes("gradient"), "Should have gradient styling for callout");
  });

  it("uses grid layout for desktop, stacked on mobile", () => {
    assert.ok(source.includes("grid-cols-1"), "Should stack on mobile (grid-cols-1)");
    assert.ok(source.includes("lg:grid-cols-3"), "Should use grid on desktop");
  });

  it("each feature has icon, title, and description", () => {
    assert.ok(source.includes("icon:"), "Features should have icons");
    assert.ok(source.includes("title:"), "Features should have titles");
    assert.ok(source.includes("description:"), "Features should have descriptions");
  });

  it("includes key features: breathable, adjustable, lightweight, medical-grade", () => {
    assert.ok(source.includes("Breathable"), "Should include breathable feature");
    assert.ok(source.includes("Adjustable"), "Should include adjustable feature");
    assert.ok(source.includes("Lightweight"), "Should include lightweight feature");
    assert.ok(source.includes("Medical-Grade"), "Should include medical-grade feature");
  });

  it("exports a default function component", () => {
    assert.ok(source.includes("export default function Features"), "Should export default function");
  });
});
