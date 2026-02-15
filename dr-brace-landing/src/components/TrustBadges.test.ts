import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(path.join(__dirname, "TrustBadges.tsx"), "utf-8");

describe("TrustBadgesSection", () => {
  it("has FSA/HSA badge", () => {
    assert.ok(source.includes("FSA/HSA Eligible"), "Should have FSA/HSA badge");
    assert.ok(source.includes("badge-fsa-hsa"), "Should have testid");
  });

  it("has secure checkout badge", () => {
    assert.ok(source.includes("Secure Checkout"), "Should have secure checkout badge");
    assert.ok(source.includes("badge-secure-checkout"), "Should have testid");
  });

  it("has money-back guarantee badge", () => {
    assert.ok(source.includes("Money-Back Guarantee"), "Should have money-back badge");
    assert.ok(source.includes("badge-money-back"), "Should have testid");
  });

  it("has free shipping badge", () => {
    assert.ok(source.includes("Free Shipping"), "Should have free shipping badge");
    assert.ok(source.includes("badge-free-shipping"), "Should have testid");
  });

  it("is responsive with grid layout", () => {
    assert.ok(source.includes("grid-cols-2"), "Mobile 2-col grid");
    assert.ok(source.includes("md:grid-cols-4"), "Desktop 4-col grid");
  });
});
