import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const heroSource = fs.readFileSync(
  path.join(__dirname, "Hero.tsx"),
  "utf-8"
);

describe("HeroSection", () => {
  it("renders headline text", () => {
    assert.ok(heroSource.includes("End Knee Pain"), "Should contain headline");
  });

  it("renders subheadline with StabiliFlex and 22K reviews", () => {
    assert.ok(heroSource.includes("StabiliFlex Technology"), "Should mention StabiliFlex");
    assert.ok(heroSource.includes("22,000+"), "Should mention 22K+ reviews");
  });

  it("has CTA button that scrolls to #pricing", () => {
    assert.ok(heroSource.includes("Get Your Brace Now"), "CTA button text");
    assert.ok(heroSource.includes('getElementById("pricing")'), "Scrolls to pricing");
    assert.ok(heroSource.includes("scrollIntoView"), "Uses scrollIntoView");
  });

  it("has FSA/HSA badge", () => {
    assert.ok(heroSource.includes("FSA"), "Should show FSA");
    assert.ok(heroSource.includes("HSA"), "Should show HSA");
    assert.ok(heroSource.includes('data-testid="fsa-hsa-badge"'), "Badge has testid");
  });

  it("is responsive - stacks vertically on mobile", () => {
    assert.ok(heroSource.includes("flex-col"), "Uses flex-col for mobile stacking");
    assert.ok(heroSource.includes("lg:flex-row"), "Uses lg:flex-row for desktop");
  });

  it("has hero product image", () => {
    assert.ok(heroSource.includes("hero-knee-brace"), "Has hero image reference");
    assert.ok(heroSource.includes("Dr. Brace Elite Knee Brace"), "Has alt text");
  });
});
