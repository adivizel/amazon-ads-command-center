import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(
  path.join(__dirname, "FAQSection.tsx"),
  "utf-8"
);

describe("FAQSection", () => {
  it("renders at least 6 FAQ items", () => {
    const questionMatches = source.match(/question:\s*"/g);
    assert.ok(questionMatches && questionMatches.length >= 6, `Should have at least 6 FAQs, found ${questionMatches?.length}`);
  });

  it("covers sizing topic", () => {
    assert.ok(source.includes("size"), "Should cover sizing");
  });

  it("covers materials topic", () => {
    assert.ok(source.includes("material"), "Should cover materials");
  });

  it("covers 180-day guarantee topic", () => {
    assert.ok(source.includes("180-day"), "Should cover guarantee");
  });

  it("covers FSA/HSA topic", () => {
    assert.ok(source.includes("FSA") && source.includes("HSA"), "Should cover FSA/HSA");
  });

  it("covers shipping topic", () => {
    assert.ok(source.includes("shipping"), "Should cover shipping");
  });

  it("covers usage topic", () => {
    assert.ok(source.includes("wear") || source.includes("activities"), "Should cover usage");
  });

  it("implements accordion - only one open at a time via state", () => {
    assert.ok(source.includes("useState<number | null>"), "Uses single index state for accordion");
    assert.ok(source.includes("prev === index ? null : index"), "Toggles between open/close");
  });

  it("has smooth open/close animation", () => {
    assert.ok(source.includes("transition-all"), "Uses transition for animation");
    assert.ok(source.includes("max-h-0") && source.includes("max-h-96"), "Animates max-height");
    assert.ok(source.includes("duration-300"), "Has animation duration");
  });

  it("has aria-expanded for accessibility", () => {
    assert.ok(source.includes("aria-expanded"), "Has aria-expanded attribute");
  });

  it("has test IDs for questions and answers", () => {
    assert.ok(source.includes("faq-question-"), "Has question test IDs");
    assert.ok(source.includes("faq-answer-"), "Has answer test IDs");
    assert.ok(source.includes("faq-list"), "Has faq-list test ID");
  });
});
