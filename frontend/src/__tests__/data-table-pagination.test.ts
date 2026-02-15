import { describe, it } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const src = readFileSync(
  join(__dirname, "../components/data-table.tsx"),
  "utf-8"
);

describe("US-008: DataTable Pagination", () => {
  it("exports DataTable component", () => {
    assert.ok(src.includes("export function DataTable"));
  });

  it("has pagination props in interface", () => {
    assert.ok(src.includes("pageSize?"));
    assert.ok(src.includes("currentPage?"));
    assert.ok(src.includes("totalItems?"));
    assert.ok(src.includes("onPageChange?"));
  });

  it("pagination is optional (hasPagination guard)", () => {
    assert.ok(src.includes("hasPagination"));
    assert.ok(src.includes("currentPage !== undefined"));
  });

  it("renders pagination controls with data-testid", () => {
    assert.ok(src.includes('data-testid="pagination"'));
    assert.ok(src.includes('data-testid="pagination-prev"'));
    assert.ok(src.includes('data-testid="pagination-next"'));
    assert.ok(src.includes('data-testid="pagination-info"'));
  });

  it("shows 'Showing X-Y of Z results' text", () => {
    assert.ok(src.includes("Showing {startItem}-{endItem} of {totalItems} results"));
  });

  it("has Previous/Next buttons with ChevronLeft/ChevronRight icons", () => {
    assert.ok(src.includes("ChevronLeft"));
    assert.ok(src.includes("ChevronRight"));
  });

  it("disables Previous on first page", () => {
    assert.ok(src.includes("disabled={currentPage! <= 1}"));
  });

  it("disables Next on last page", () => {
    assert.ok(src.includes("disabled={currentPage! >= totalPages}"));
  });

  it("highlights current page with emerald styling", () => {
    assert.ok(src.includes("bg-emerald-500/20"));
    assert.ok(src.includes("text-emerald-400"));
  });

  it("has page size selector", () => {
    assert.ok(src.includes('data-testid="page-size-select"'));
    assert.ok(src.includes("onPageSizeChange"));
  });

  it("default page size is 25", () => {
    assert.ok(src.includes("pageSize ?? 25"));
  });

  it("uses glassmorphism styling for pagination bar", () => {
    assert.ok(src.includes("bg-[rgba(255,255,255,0.04)]"));
    assert.ok(src.includes("border-white/5"));
  });

  it("renders page number buttons with ellipsis for large page counts", () => {
    assert.ok(src.includes('"..."'));
    assert.ok(src.includes("ellipsis"));
  });

  it("pagination only renders when hasPagination is true", () => {
    // The pagination block is wrapped in {hasPagination && (...)}
    assert.ok(src.includes("{hasPagination && ("));
  });
});
