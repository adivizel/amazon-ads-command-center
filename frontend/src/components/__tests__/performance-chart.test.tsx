import React from "react";

// Mock recharts to avoid canvas/DOM issues in test
jest.mock("recharts", () => {
  const Original = jest.requireActual("recharts");
  return {
    ...Original,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="responsive-container">{children}</div>
    ),
  };
});

// Mock fetchApi
const mockData = {
  daily_trend: [
    { date: "2026-01-01", spend: 100, sales: 300, orders: 10, acos: 33.33 },
    { date: "2026-01-02", spend: 120, sales: 350, orders: 12, acos: 34.29 },
    { date: "2026-01-03", spend: 90, sales: 280, orders: 9, acos: 32.14 },
  ],
};

jest.mock("@/lib/api", () => ({
  fetchApi: jest.fn(() => Promise.resolve(mockData)),
  fmtCurrency: (v: number) => `$${v.toFixed(2)}`,
}));

import { render, screen, waitFor } from "@testing-library/react";
import { PerformanceChart } from "../performance-chart";

describe("PerformanceChart", () => {
  it("renders the chart title", async () => {
    render(<PerformanceChart granularity="daily" />);
    await waitFor(() => {
      expect(screen.getByText("Performance Trends")).toBeInTheDocument();
    });
  });

  it("shows daily label with period count", async () => {
    render(<PerformanceChart granularity="daily" />);
    await waitFor(() => {
      expect(screen.getByText(/Daily · 3 periods/)).toBeInTheDocument();
    });
  });

  it("renders responsive container", async () => {
    render(<PerformanceChart granularity="daily" />);
    await waitFor(() => {
      expect(screen.getByTestId("responsive-container")).toBeInTheDocument();
    });
  });

  it("shows loading state initially", () => {
    render(<PerformanceChart granularity="daily" />);
    expect(screen.getByText("Loading chart…")).toBeInTheDocument();
  });

  it("passes portfolio parameter to fetchApi", async () => {
    const { fetchApi } = await import("@/lib/api") as { fetchApi: jest.Mock };
    fetchApi.mockClear();
    render(<PerformanceChart granularity="daily" portfolio="Dr Brace" />);
    await waitFor(() => {
      expect(fetchApi).toHaveBeenCalledWith(
        "/api/analytics?product_family=Dr%20Brace"
      );
    });
  });

  it("aggregates weekly when granularity is weekly", async () => {
    render(<PerformanceChart granularity="weekly" />);
    await waitFor(() => {
      // All 3 dates in same week → 1 period
      expect(screen.getByText(/Weekly · 1 periods/)).toBeInTheDocument();
    });
  });
});
