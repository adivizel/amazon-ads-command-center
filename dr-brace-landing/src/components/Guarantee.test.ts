import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(path.join(__dirname, "Guarantee.tsx"), "utf-8");

describe("GuaranteeSection", () => {
  it("displays 180-day guarantee prominently", () => {
    assert.ok(source.includes("180-Day Money-Back Guarantee"), "Should have 180-day headline");
  });

  it("has guarantee seal/badge", () => {
    assert.ok(source.includes("guarantee-seal"), "Should have seal testid");
  });

  it("has reassuring copy", () => {
    assert.ok(source.includes("hassle-free"), "Should have reassuring language");
    assert.ok(source.includes("No questions asked"), "Should mention no questions asked");
  });

  it("is responsive", () => {
    assert.ok(source.includes("md:text-4xl"), "Responsive heading size");
    assert.ok(source.includes("max-w-3xl"), "Constrained width");
  });
});
