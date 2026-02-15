"use client";

import { useState, useMemo, ReactNode } from "react";
import { ChevronUp, ChevronDown, Columns3 } from "lucide-react";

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
      <div className="flex justify-end mb-3">
        <div className="relative">
          <button
            onClick={() => setShowColPicker(!showColPicker)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-white/30 hover:text-white/60 bg-white/[0.04] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl transition-all duration-200"
          >
            <Columns3 className="w-3.5 h-3.5" />
            Columns
          </button>
          {showColPicker && (
            <div className="absolute right-0 top-full mt-1 bg-[#12121a] border border-white/[0.1] rounded-xl p-2 z-50 min-w-[180px] shadow-2xl shadow-black/50">
              {columns.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-white/50 hover:text-white hover:bg-white/[0.04] rounded-lg cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={!hiddenCols.has(col.key)}
                    onChange={() => toggleCol(col.key)}
                    className="accent-blue-500 rounded"
                  />
                  {col.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)]">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="bg-white/[0.03]">
              {visibleCols.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-wider whitespace-nowrap ${
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                  } ${col.sortable ? "cursor-pointer hover:text-white/50 select-none transition-colors" : ""}`}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      sortDir === "asc" ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length} className="px-4 py-16 text-center text-white/20 text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, i) => {
                const key = getRowKey(row, i);
                const isExpanded = expandedKeys.has(key);
                return (
                  <>
                    <tr
                      key={key}
                      className={`border-t border-white/[0.04] hover:bg-white/[0.04] transition-all duration-150 ${
                        i % 2 === 1 ? "bg-white/[0.01]" : ""
                      } ${
                        onRowClick || expandedRow ? "cursor-pointer" : ""
                      } ${rowClassName?.(row) || ""} group/row`}
                      onClick={() => {
                        if (expandedRow) toggleExpand(key);
                        else onRowClick?.(row);
                      }}
                    >
                      {visibleCols.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 whitespace-nowrap ${
                            col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                          }`}
                        >
                          {col.render(row, i)}
                        </td>
                      ))}
                    </tr>
                    {isExpanded && expandedRow && (
                      <tr key={`${key}-expanded`} className="bg-white/[0.02]">
                        <td colSpan={visibleCols.length} className="px-6 py-5">
                          {expandedRow(row)}
                        </td>
                      </tr>
                    )}
                  </>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
