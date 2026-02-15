import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const src = readFileSync(join(__dirname, "BeforeAfter.tsx"), "utf-8");

describe("BeforeAfterSection", () => {
  it("exports a default function component", () => {
    assert.match(src, /export default function BeforeAfter/);
  });

  it("renders a before content block", () => {
    assert.match(src, /data-block="before"/);
    assert.match(src, /Before Dr\. Brace/);
  });

  it("renders an after content block", () => {
    assert.match(src, /data-block="after"/);
    assert.match(src, /After Dr\. Brace/);
  });

  it("displays at least 2 customer testimonial quotes", () => {
    const matches = src.match(/data-testimonial=/g);
    assert.ok(matches, "should have testimonial elements");
    // testimonials array has 3 items rendered via map
    const testimonialArray = src.match(/quote:/g);
    assert.ok(testimonialArray && testimonialArray.length >= 2, "at least 2 testimonials");
  });

  it("has responsive classes for mobile layout", () => {
    assert.match(src, /grid md:grid-cols-2/);
    assert.match(src, /grid md:grid-cols-3/);
    assert.match(src, /px-4 sm:px-6/);
  });

  it("uses brand colors", () => {
    assert.match(src, /brand-gold/);
    assert.match(src, /brand-dark/);
    assert.match(src, /brand-card/);
  });

  it("has section id for navigation", () => {
    assert.match(src, /id="before-after"/);
  });
});
