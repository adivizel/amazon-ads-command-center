import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pagePath = join(__dirname, "..", "app", "targeting", "page.tsx");
const src = readFileSync(pagePath, "utf-8");

describe("US-012: Targeting page", () => {
  it("imports PageHeader component", () => {
    assert.ok(src.includes('import { PageHeader }'), "should import PageHeader");
  });

  it("renders PageHeader with title Targeting", () => {
    assert.ok(src.includes('title="Targeting"'), "should have title Targeting");
  });

  it("has breadcrumbs with Home > Targeting", () => {
    assert.ok(src.includes('label: "Home"'), "should have Home breadcrumb");
    assert.ok(src.includes('label: "Targeting"'), "should have Targeting breadcrumb");
  });

  it("imports LoadingSkeleton", () => {
    assert.ok(src.includes('import { LoadingSkeleton }'), "should import LoadingSkeleton");
  });

  it("uses LoadingSkeleton for loading state", () => {
    assert.ok(src.includes('<LoadingSkeleton'), "should render LoadingSkeleton");
  });

  it("imports ErrorState", () => {
    assert.ok(src.includes('import { ErrorState }'), "should import ErrorState");
  });

  it("uses ErrorState with retry", () => {
    assert.ok(src.includes('<ErrorState'), "should render ErrorState");
    assert.ok(src.includes('onRetry={reload}'), "should have retry handler");
  });

  it("uses glassmorphism card wrapper", () => {
    assert.ok(src.includes('bg-[rgba(255,255,255,0.04)]'), "should have glassmorphism bg");
    assert.ok(src.includes('border-white/5'), "should have glassmorphism border");
    assert.ok(src.includes('rounded-2xl'), "should have rounded corners");
  });
});
