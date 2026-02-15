import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const source = fs.readFileSync(path.join(__dirname, "Footer.tsx"), "utf-8");

describe("Footer", () => {
  it("renders copyright", () => {
    assert.ok(source.includes("Dr. Brace. All rights reserved"), "Should have copyright");
  });

  it("has disclaimer text", () => {
    assert.ok(source.includes("Disclaimer"), "Should have disclaimer");
    assert.ok(source.includes("not intended to diagnose"), "Should have medical disclaimer");
  });

  it("has navigation links", () => {
    assert.ok(source.includes("Privacy Policy"), "Should have privacy link");
    assert.ok(source.includes("Terms of Service"), "Should have terms link");
    assert.ok(source.includes("Refund Policy"), "Should have refund link");
  });

  it("has contact info", () => {
    assert.ok(source.includes("support@drbrace.com"), "Should have email");
  });

  it("is responsive", () => {
    assert.ok(source.includes("grid-cols-1"), "Mobile single column");
    assert.ok(source.includes("md:grid-cols-3"), "Desktop 3 columns");
  });
});
