import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const source = readFileSync(join(__dirname, "StickyCTA.tsx"), "utf-8");

describe("StickyCTA", () => {
  it("renders as fixed bottom element", () => {
    assert.ok(source.includes("fixed bottom-0"), "Should have fixed bottom positioning");
  });

  it("is hidden on md and above (mobile only)", () => {
    assert.ok(source.includes("md:hidden"), "Should be hidden on md+ screens");
  });

  it("links to #pricing section", () => {
    assert.ok(source.includes('href="#pricing"'), "Should link to #pricing");
  });

  it("is hidden until user scrolls past hero", () => {
    assert.ok(source.includes("translate-y-full"), "Should translate off-screen when not visible");
    assert.ok(source.includes('getElementById("hero")'), "Should reference hero element");
  });

  it("uses scroll event listener", () => {
    assert.ok(source.includes("addEventListener") && source.includes('"scroll"'), "Should listen to scroll events");
  });

  it("has smooth transition", () => {
    assert.ok(source.includes("transition-transform") || source.includes("transition"), "Should have transition");
  });

  it("has CTA button text", () => {
    assert.ok(source.includes("Get Your Brace Now"), "Should have CTA text");
  });
});
