"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { getDefaultDates } from "./api";

interface FiltersState {
  startDate: string;
  endDate: string;
  compareStart: string;
  compareEnd: string;
  compareEnabled: boolean;
  portfolio: string;
}

interface FiltersContextType extends FiltersState {
  setStartDate: (v: string) => void;
  setEndDate: (v: string) => void;
  setCompareStart: (v: string) => void;
  setCompareEnd: (v: string) => void;
  setCompareEnabled: (v: boolean) => void;
  setPortfolio: (v: string) => void;
  setPreset: (days: number) => void;
}

const defaults = getDefaultDates();

const FiltersContext = createContext<FiltersContextType | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [startDate, setStartDate] = useState(defaults.startDate);
  const [endDate, setEndDate] = useState(defaults.endDate);
  const [compareStart, setCompareStart] = useState(defaults.compareStart);
  const [compareEnd, setCompareEnd] = useState(defaults.compareEnd);
  const [compareEnabled, setCompareEnabled] = useState(true);
  const [portfolio, setPortfolio] = useState("All");

  const setPreset = useCallback((days: number) => {
    const end = new Date();
    const start = new Date();
    if (days === 0) {
      // Today
      setStartDate(end.toISOString().split("T")[0]);
      setEndDate(end.toISOString().split("T")[0]);
    } else {
      start.setDate(end.getDate() - days);
      setStartDate(start.toISOString().split("T")[0]);
      setEndDate(end.toISOString().split("T")[0]);
    }
    const cEnd = new Date(start);
    cEnd.setDate(cEnd.getDate() - 1);
    const cStart = new Date(cEnd);
    cStart.setDate(cStart.getDate() - (days || 1));
    setCompareStart(cStart.toISOString().split("T")[0]);
    setCompareEnd(cEnd.toISOString().split("T")[0]);
  }, []);

  return (
    <FiltersContext.Provider value={{
      startDate, endDate, compareStart, compareEnd, compareEnabled, portfolio,
      setStartDate, setEndDate, setCompareStart, setCompareEnd, setCompareEnabled, setPortfolio, setPreset,
    }}>
      {children}
    </FiltersContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters must be used within FiltersProvider");
  return ctx;
}
