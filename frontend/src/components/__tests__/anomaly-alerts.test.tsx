import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AnomalyAlerts } from "../anomaly-alerts";
import { fetchApi } from "@/lib/api";

jest.mock("@/lib/api", () => ({
  fetchApi: jest.fn(),
  fmtCurrency: (v: number) => `$${v.toFixed(2)}`,
}));

const mockAlerts = [
  {
    type: "spend_spike",
    severity: "high",
    campaign: "Campaign Alpha",
    metric: "spend",
    current_value: 120.5,
    baseline_value: 40.0,
    change_pct: 201.3,
    detected_at: "2026-02-15",
  },
  {
    type: "cpa_jump",
    severity: "medium",
    campaign: "Campaign Beta",
    metric: "cpa",
    current_value: 25.0,
    baseline_value: 15.0,
    change_pct: 66.7,
    detected_at: "2026-02-15",
  },
];

describe("AnomalyAlerts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders alerts with correct severity colors", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockAlerts);
    render(<AnomalyAlerts />);
    await waitFor(() => {
      expect(screen.getByTestId("anomaly-alerts")).toBeInTheDocument();
    });
    expect(screen.getAllByTestId("anomaly-alert-item")).toHaveLength(2);
    expect(screen.getByText("Critical")).toBeInTheDocument();
    expect(screen.getByText("Warning")).toBeInTheDocument();
  });

  it("shows campaign name and change percentage", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockAlerts);
    render(<AnomalyAlerts />);
    await waitFor(() => {
      expect(screen.getByText("Campaign Alpha")).toBeInTheDocument();
    });
    expect(screen.getByText("Campaign Beta")).toBeInTheDocument();
    expect(screen.getByText("+201.3%")).toBeInTheDocument();
    expect(screen.getByText("+66.7%")).toBeInTheDocument();
  });

  it("dismisses an alert when clicking X", async () => {
    (fetchApi as jest.Mock).mockResolvedValue(mockAlerts);
    render(<AnomalyAlerts />);
    await waitFor(() => {
      expect(screen.getAllByTestId("anomaly-alert-item")).toHaveLength(2);
    });
    const dismissButtons = screen.getAllByLabelText("Dismiss alert");
    fireEvent.click(dismissButtons[0]);
    expect(screen.getAllByTestId("anomaly-alert-item")).toHaveLength(1);
  });

  it("shows empty state when no anomalies", async () => {
    (fetchApi as jest.Mock).mockResolvedValue([]);
    render(<AnomalyAlerts />);
    await waitFor(() => {
      expect(screen.getByText("No anomalies detected ✓")).toBeInTheDocument();
    });
  });
});
