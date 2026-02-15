import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function read(rel: string) {
  return readFileSync(join(__dirname, "..", rel), "utf-8");
}

describe("US-016: Button hover/active states and micro-interactions", () => {
  describe("Button component", () => {
    const src = read("components/ui/button.tsx");

    it("has hover scale effect", () => {
      assert.ok(src.includes("hover:scale-[1.02]"), "Button should have hover:scale-[1.02]");
    });

    it("has active press effect", () => {
      assert.ok(src.includes("active:scale-[0.97]"), "Button should have active:scale-[0.97]");
    });

    it("has hover brightness", () => {
      assert.ok(src.includes("hover:brightness-110"), "Button should have hover:brightness-110");
    });

    it("has transition-all duration-150", () => {
      assert.ok(src.includes("transition-all"), "Button should have transition-all");
      assert.ok(src.includes("duration-150"), "Button should have duration-150");
    });
  });

  describe("Badge component", () => {
    const src = read("components/ui/badge.tsx");

    it("has transition-all duration-150", () => {
      assert.ok(src.includes("transition-all"), "Badge should have transition-all");
      assert.ok(src.includes("duration-150"), "Badge should have duration-150");
    });

    it("has hover brightness", () => {
      assert.ok(src.includes("hover:brightness-110"), "Badge should have hover:brightness-110");
    });
  });

  describe("FadeIn component", () => {
    const src = read("components/fade-in.tsx");

    it("exists and exports FadeIn", () => {
      assert.ok(src.includes("export function FadeIn"), "Should export FadeIn");
    });

    it("uses transition-opacity", () => {
      assert.ok(src.includes("transition-opacity"), "Should use transition-opacity class");
    });

    it("manages visibility state", () => {
      assert.ok(src.includes("useState(false)"), "Should start invisible");
      assert.ok(src.includes("setVisible(true)"), "Should become visible");
    });

    it("supports duration and delay props", () => {
      assert.ok(src.includes("duration"), "Should accept duration prop");
      assert.ok(src.includes("delay"), "Should accept delay prop");
    });
  });

  describe("CSS animations", () => {
    const css = read("app/globals.css");

    it("has fade-in keyframe", () => {
      assert.ok(css.includes("@keyframes fade-in"), "Should define fade-in keyframe");
    });

    it("has animate-fade-in class", () => {
      assert.ok(css.includes(".animate-fade-in"), "Should define .animate-fade-in class");
    });
  });
});
