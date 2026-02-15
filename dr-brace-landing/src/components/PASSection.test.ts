import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(
  path.join(__dirname, "PASSection.tsx"),
  "utf-8"
);

describe("PASSection", () => {
  it("renders 3 distinct phase blocks (problem, agitate, solve)", () => {
    assert.ok(source.includes('id: "problem"'), "Has problem phase");
    assert.ok(source.includes('id: "agitate"'), "Has agitate phase");
    assert.ok(source.includes('id: "solve"'), "Has solve phase");
    assert.ok(source.includes("data-phase={phase.id}"), "Renders data-phase attribute");
  });

  it("each block has a heading and descriptive text", () => {
    assert.ok(source.includes("Knee Pain Is Stealing Your Life"), "Problem heading");
    assert.ok(source.includes("Most Braces Make It Worse"), "Agitate heading");
    assert.ok(source.includes("Dr. Brace Elite with StabiliFlex Technology"), "Solve heading");
    assert.ok(source.includes("Every step hurts"), "Problem description");
    assert.ok(source.includes("bulky, uncomfortable braces"), "Agitate description");
    assert.ok(source.includes("StabiliFlex Technology"), "Solve mentions StabiliFlex");
  });

  it("is responsive with mobile-first grid", () => {
    assert.ok(source.includes("grid-cols-1"), "Single column on mobile");
    assert.ok(source.includes("md:grid-cols-3"), "3 columns on desktop");
  });

  it("uses dark background with brand colors", () => {
    assert.ok(source.includes("bg-brand-dark"), "Dark background");
    assert.ok(source.includes("text-brand-white"), "White text");
    assert.ok(source.includes("text-brand-gold"), "Gold accent");
    assert.ok(source.includes("bg-brand-card"), "Card background");
  });

  it("uses icons for each phase", () => {
    assert.ok(source.includes("⚠️"), "Problem icon");
    assert.ok(source.includes("😤"), "Agitate icon");
    assert.ok(source.includes("✅"), "Solve icon");
  });

  it("exports as default function", () => {
    assert.ok(source.includes("export default function PASSection"), "Default export");
  });
});
