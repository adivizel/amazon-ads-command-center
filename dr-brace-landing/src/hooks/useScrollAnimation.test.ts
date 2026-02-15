import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const hookSource = readFileSync(
  join(__dirname, "useScrollAnimation.ts"),
  "utf-8"
);

describe("useScrollAnimation hook", () => {
  it("should use IntersectionObserver", () => {
    assert.ok(
      hookSource.includes("IntersectionObserver"),
      "Hook must use IntersectionObserver"
    );
  });

  it("should use useRef for element reference", () => {
    assert.ok(
      hookSource.includes("useRef"),
      "Hook must use useRef"
    );
  });

  it("should track visibility state with useState", () => {
    assert.ok(
      hookSource.includes("useState"),
      "Hook must use useState for visibility"
    );
  });

  it("should respect prefers-reduced-motion", () => {
    assert.ok(
      hookSource.includes("prefers-reduced-motion"),
      "Hook must check prefers-reduced-motion media query"
    );
  });

  it("should set isVisible true when reduced motion is preferred", () => {
    assert.ok(
      hookSource.includes("setIsVisible(true)"),
      "Hook should immediately show content when reduced motion is preferred"
    );
  });

  it("should unobserve element after it becomes visible", () => {
    assert.ok(
      hookSource.includes("observer.unobserve"),
      "Hook should unobserve after intersection"
    );
  });

  it("should return ref and isVisible", () => {
    assert.ok(
      hookSource.includes("return { ref, isVisible }"),
      "Hook must return ref and isVisible"
    );
  });

  it("should export useScrollAnimation as named export", () => {
    assert.ok(
      hookSource.includes("export function useScrollAnimation"),
      "Must be a named export"
    );
  });
});

// Test ScrollAnimationWrapper
const wrapperSource = readFileSync(
  join(__dirname, "..", "components", "ScrollAnimationWrapper.tsx"),
  "utf-8"
);

describe("ScrollAnimationWrapper component", () => {
  it("should import useScrollAnimation hook", () => {
    assert.ok(
      wrapperSource.includes("useScrollAnimation"),
      "Wrapper must use the hook"
    );
  });

  it("should apply opacity and translate transitions", () => {
    assert.ok(
      wrapperSource.includes("opacity-0") && wrapperSource.includes("opacity-100"),
      "Must transition opacity"
    );
    assert.ok(
      wrapperSource.includes("translate-y"),
      "Must transition translateY"
    );
  });

  it("should use transition CSS classes", () => {
    assert.ok(
      wrapperSource.includes("transition-all") || wrapperSource.includes("transition"),
      "Must have CSS transition classes"
    );
  });
});

// Test page.tsx uses ScrollAnimationWrapper
const pageSource = readFileSync(
  join(__dirname, "..", "app", "page.tsx"),
  "utf-8"
);

describe("page.tsx scroll animations", () => {
  it("should import ScrollAnimationWrapper", () => {
    assert.ok(
      pageSource.includes("ScrollAnimationWrapper"),
      "Page must use ScrollAnimationWrapper"
    );
  });

  it("should wrap sections with ScrollAnimationWrapper", () => {
    const wrapperCount = (pageSource.match(/<ScrollAnimationWrapper>/g) || []).length;
    assert.ok(
      wrapperCount >= 5,
      `Expected at least 5 wrapped sections, got ${wrapperCount}`
    );
  });
});
