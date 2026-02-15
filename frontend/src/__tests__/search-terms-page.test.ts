import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pagePath = join(__dirname, "..", "app", "search-terms", "page.tsx");
const src = readFileSync(pagePath, "utf-8");

describe("US-012: Search Terms page", () => {
  it("imports PageHeader component", () => {
    assert.ok(src.includes('import { PageHeader }'), "should import PageHeader");
  });

  it("renders PageHeader with title Search Terms", () => {
    assert.ok(src.includes('title="Search Terms"'), "should have title Search Terms");
  });

  it("has breadcrumbs with Home > Search Terms", () => {
    assert.ok(src.includes('label: "Home"'), "should have Home breadcrumb");
    assert.ok(src.includes('label: "Search Terms"'), "should have Search Terms breadcrumb");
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
