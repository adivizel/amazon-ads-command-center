import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { BudgetPacing } from "../budget-pacing";
import { fetchApi } from "@/lib/api";

jest.mock("@/lib/api", () => ({
  fetchApi: jest.fn(),
  fmtCurrency: (v: number) => `$${v.toFixed(2)}`,
}));

const mockPacing = [
  {
    campaign: "Campaign On Track",
    daily_budget: 100,
    spent_today: 60,
    avg_daily_spend: 75,
    projected_daily: 80,
    pacing_ratio: 0.8,
    pacing_status: "on_track",
    spent_this_month: 1200,
    projected_monthly: 2400,
    monthly_budget: 3000,
  },
  {
    campaign: "Campaign Over",
    daily_budget: 50,
    spent_today: 70,
    avg_daily_spend: 65,
    projected_daily: 65,
    pacing_ratio: 1.3,
    pacing_status: "overpacing",
    spent_this_month: 1500,
    projected_monthly: 2000,
    monthly_budget: 1500,
  },
  {
    campaign: "Campaign Under",
    daily_budget: 100,
    spent_today: 10,
    avg_daily_spend: 20,
    projected_daily: 20,
    pacing_ratio: 0.2,
    pacing_status: "underpacing",
    spent_this_month: 300,
    projected_monthly: 600,
    monthly_budget: 3000,
  },
];

describe("BudgetPacing", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders pacing items sorted by concern level", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockPacing);
    render(<BudgetPacing />);
    await waitFor(() => {
      expect(screen.getByTestId("budget-pacing")).toBeInTheDocument();
    });
    const items = screen.getAllByTestId("budget-pacing-item");
    expect(items).toHaveLength(3);
    // Overpacing should be first
    expect(items[0]).toHaveTextContent("Campaign Over");
  });

  it("shows correct status labels", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockPacing);
    render(<BudgetPacing />);
    await waitFor(() => {
      expect(screen.getByText("Over Budget")).toBeInTheDocument();
    });
    expect(screen.getByText("Under Budget")).toBeInTheDocument();
    expect(screen.getByText("On Track")).toBeInTheDocument();
  });

  it("shows spend vs budget values", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockPacing);
    render(<BudgetPacing />);
    await waitFor(() => {
      expect(screen.getByText("$80.00 / $100.00")).toBeInTheDocument();
    });
  });

  it("shows empty state when no data", async () => {
    (fetchApi as jest.Mock).mockResolvedValue([]);
    render(<BudgetPacing />);
    await waitFor(() => {
      expect(screen.getByText("No budget data available")).toBeInTheDocument();
    });
  });
});
