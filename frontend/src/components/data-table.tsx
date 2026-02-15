"use client";

import { useState, useMemo, ReactNode } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown, Columns3 } from "lucide-react";
import { ErrorState } from "./error-state";

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  defaultHidden?: boolean;
  align?: "left" | "right" | "center";
  width?: string;
  render: (row: T, index: number) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  sortKey?: string;
  sortDir?: "asc" | "desc";
  onSort?: (key: string, dir: "asc" | "desc") => void;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  expandedRow?: (row: T) => ReactNode;
  getRowKey: (row: T, index: number) => string;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  sortKey,
  sortDir = "asc",
  onSort,
  onRowClick,
  rowClassName,
  expandedRow,
  getRowKey,
  emptyMessage = "No data found",
}: DataTableProps<T>) {
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key))
  );
  const [showColPicker, setShowColPicker] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  const visibleCols = useMemo(
    () => columns.filter((c) => !hiddenCols.has(c.key)),
    [columns, hiddenCols]
  );

  const toggleCol = (key: string) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSort = (key: string) => {
    if (!onSort) return;
    const newDir = sortKey === key && sortDir === "asc" ? "desc" : "asc";
    onSort(key, newDir);
  };

  return (
    <div className="relative">
      {/* Column visibility toggle */}
      <div className="flex justify-end mb-2">
        <div className="relative">
          <button
            onClick={() => setShowColPicker(!showColPicker)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
          >
            <Columns3 className="w-3.5 h-3.5" />
            Columns
          </button>
          {showColPicker && (
            <div className="absolute right-0 top-full mt-1 bg-[#12121a] border border-white/10 rounded-lg p-2 z-50 min-w-[180px] shadow-2xl">
              {columns.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center gap-2 px-2 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/5 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={!hiddenCols.has(col.key)}
                    onChange={() => toggleCol(col.key)}
                    className="accent-emerald-500"
                  />
                  {col.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table with horizontal scroll on mobile */}
      <div className="overflow-x-auto rounded-xl border border-white/5 bg-[rgba(255,255,255,0.04)]" data-testid="data-table-scroll-wrapper">
        <table className="w-full text-sm" data-testid="data-table">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#08080d] border-b border-white/5">
              {visibleCols.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider whitespace-nowrap ${
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                  } ${col.sortable ? "cursor-pointer hover:text-gray-200 select-none transition-colors" : ""}`}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => col.sortable && handleSort(col.key)}
                  data-testid={`column-header-${col.key}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      sortKey === col.key ? (
                        sortDir === "asc" ? (
                          <ChevronUp className="w-3.5 h-3.5 text-emerald-400" data-testid={`sort-asc-${col.key}`} />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-emerald-400" data-testid={`sort-desc-${col.key}`} />
                        )
                      ) : (
                        <ChevronsUpDown className="w-3.5 h-3.5 text-gray-600" data-testid={`sort-none-${col.key}`} />
                      )
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {data.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={visibleCols.length} className="p-0">
                  <ErrorState message={emptyMessage} className="border-0 rounded-none" />
                </td>
              </tr>
            </tbody>
          ) : (
            data.map((row, i) => {
              const key = getRowKey(row, i);
              const isExpanded = expandedKeys.has(key);
              return (
                <tbody key={key}>
                  <tr
                    className={`border-t border-white/[0.04] transition-colors text-gray-300
                      ${i % 2 === 1 ? "bg-white/[0.02]" : ""}
                      hover:bg-white/[0.04]
                      ${onRowClick || expandedRow ? "cursor-pointer" : ""}
                      ${rowClassName?.(row) || ""}`}
                    onClick={() => {
                      if (expandedRow) toggleExpand(key);
                      else onRowClick?.(row);
                    }}
                    data-testid={`data-row-${i}`}
                  >
                    {visibleCols.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 whitespace-nowrap ${
                          col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                        }`}
                      >
                        {col.render(row, i)}
                      </td>
                    ))}
                  </tr>
                  {isExpanded && expandedRow && (
                    <tr className="bg-white/[0.02]">
                      <td colSpan={visibleCols.length} className="px-4 py-4">
                        {expandedRow(row)}
                      </td>
                    </tr>
                  )}
                </tbody>
              );
            })
          )}
        </table>
      </div>
    </div>
  );
}
