import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(
  path.join(__dirname, "SocialProof.tsx"),
  "utf-8"
);

describe("SocialProofSection", () => {
  it("displays 22,000+ reviews with star rating", () => {
    assert.ok(source.includes("22,000+"), "Should show 22,000+ reviews");
    assert.ok(source.includes("StarRating"), "Should render star rating component");
    assert.ok(source.includes("5-Star Reviews"), "Should label as 5-star reviews");
  });

  it("has at least 3 trust/stat items", () => {
    assert.ok(source.includes("Happy Customers"), "Stat: happy customers");
    assert.ok(source.includes("Units Sold"), "Stat: units sold");
    assert.ok(source.includes("Money-Back Guarantee"), "Stat: guarantee");
  });

  it("has animated counter on scroll", () => {
    assert.ok(source.includes("AnimatedCounter"), "Uses AnimatedCounter component");
    assert.ok(source.includes("IntersectionObserver"), "Uses IntersectionObserver for scroll trigger");
    assert.ok(source.includes("requestAnimationFrame"), "Animates with requestAnimationFrame");
  });

  it("shows As Seen On trust logos", () => {
    assert.ok(source.includes("As Seen On"), "Has 'As Seen On' heading");
    assert.ok(source.includes("Forbes Health"), "Shows Forbes Health");
    assert.ok(source.includes("Healthline"), "Shows Healthline");
    assert.ok(source.includes("WebMD"), "Shows WebMD");
  });

  it("is responsive with mobile grid", () => {
    assert.ok(source.includes("grid-cols-2"), "2 cols on mobile");
    assert.ok(source.includes("md:grid-cols-4"), "4 cols on desktop");
  });

  it("uses brand colors", () => {
    assert.ok(source.includes("bg-brand-dark"), "Dark background");
    assert.ok(source.includes("text-brand-gold"), "Gold accent color");
  });
});
