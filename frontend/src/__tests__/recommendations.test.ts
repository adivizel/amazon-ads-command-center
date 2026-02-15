import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pagePath = join(__dirname, "..", "app", "recommendations", "page.tsx");
const src = readFileSync(pagePath, "utf-8");

describe("US-013: Recommendations page", () => {
  it("imports PageHeader component", () => {
    assert.ok(src.includes('import { PageHeader }'), "should import PageHeader");
  });

  it("renders PageHeader with title and breadcrumbs", () => {
    assert.ok(src.includes('title="Recommendations"'), "should have title");
    assert.ok(src.includes('breadcrumbs={breadcrumbs}'), "should pass breadcrumbs");
  });

  it("has breadcrumb with Home > Recommendations", () => {
    assert.ok(src.includes('label: "Home"'), "breadcrumb should have Home");
    assert.ok(src.includes('label: "Recommendations"'), "breadcrumb should have Recommendations");
  });

  it("imports and uses useToast hook", () => {
    assert.ok(src.includes('import { useToast }'), "should import useToast");
    assert.ok(src.includes('useToast()'), "should call useToast");
    assert.ok(src.includes('toastCtx.toast('), "should call toast function");
  });

  it("has handleApprove that shows success toast", () => {
    assert.ok(src.includes('handleApprove'), "should have handleApprove");
    assert.ok(src.includes('"success"'), "approve should use success variant");
  });

  it("has handleReject that shows warning toast", () => {
    assert.ok(src.includes('handleReject'), "should have handleReject");
    assert.ok(src.includes('"warning"'), "reject should use warning variant");
  });

  it("has Approve and Reject buttons", () => {
    assert.ok(src.includes('Approve'), "should have Approve button text");
    assert.ok(src.includes('Reject'), "should have Reject button text");
    assert.ok(src.includes('handleApprove(rec)'), "approve button should call handleApprove");
    assert.ok(src.includes('handleReject(rec)'), "reject button should call handleReject");
  });

  it("uses glassmorphism styling on cards", () => {
    assert.ok(src.includes('bg-[rgba(255,255,255,0.04)]'), "should use glassmorphism bg");
    assert.ok(src.includes('border-white/5'), "should have subtle border");
    assert.ok(src.includes('rounded-2xl'), "should have rounded-2xl");
  });

  it("has hover effects on cards", () => {
    assert.ok(src.includes('hover:scale-[1.02]'), "should scale on hover");
    assert.ok(src.includes('hover:border-white/10'), "should brighten border on hover");
  });

  it("uses LoadingSkeleton for loading state", () => {
    assert.ok(src.includes('import { LoadingSkeleton }'), "should import LoadingSkeleton");
    assert.ok(src.includes('<LoadingSkeleton'), "should render LoadingSkeleton");
  });
});
