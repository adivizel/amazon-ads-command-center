"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorBoundary, ErrorState } from "@/components/error-boundary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchApi, fmtCurrency } from "@/lib/api";
import { Save, CheckCircle, AlertCircle } from "lucide-react";

interface ProductTarget {
  target_cpa: number;
  target_acos: number;
  priority: string;
}

interface SettingsData {
  product_families: Record<string, ProductTarget>;
  defaults: Record<string, number>;
}

type EditableTargets = Record<string, { target_cpa: string; target_acos: string; priority: string }>;

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [targets, setTargets] = useState<EditableTargets>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchApi<SettingsData>("/api/settings").then((d) => {
      setData(d);
      const t: EditableTargets = {};
      for (const [name, val] of Object.entries(d.product_families)) {
        t[name] = {
          target_cpa: val.target_cpa.toString(),
          target_acos: val.target_acos.toString(),
          priority: val.priority,
        };
      }
      setTargets(t);
    });
  }, []);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const updated: Record<string, ProductTarget> = {};
      for (const [name, val] of Object.entries(targets)) {
        updated[name] = {
          target_cpa: parseFloat(val.target_cpa) || 0,
          target_acos: parseFloat(val.target_acos) || 0,
          priority: val.priority,
        };
      }
      await fetchApi("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_families: updated }),
      });
      showToast("success", "Settings saved successfully");
    } catch {
      showToast("error", "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const updateTarget = (name: string, field: keyof EditableTargets[string], value: string) => {
    setTargets((prev) => ({
      ...prev,
      [name]: { ...prev[name], [field]: value },
    }));
  };

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">Loading settings...</div>
      </div>
    );
  }

  const priorityColors: Record<string, string> = {
    high: "bg-danger/15 text-danger border-danger/30",
    medium: "bg-warning/15 text-warning border-warning/30",
    low: "bg-info/15 text-info border-info/30",
  };

  const ruleParams = [
    { label: "Bid Decrease Step", key: "bid_decrease_step", fmt: (v: number) => fmtCurrency(v) },
    { label: "Bid Decrease Max", key: "bid_decrease_max", fmt: (v: number) => fmtCurrency(v) },
    { label: "Bid Increase Step", key: "bid_increase_step", fmt: (v: number) => fmtCurrency(v) },
    { label: "Bid Increase Max", key: "bid_increase_max", fmt: (v: number) => fmtCurrency(v) },
    { label: "Budget Decrease Amount", key: "budget_decrease_amount", fmt: (v: number) => fmtCurrency(v) },
    { label: "Budget Decrease %", key: "budget_decrease_percent", fmt: (v: number) => `${v}%` },
    { label: "Budget Increase Min", key: "budget_increase_min", fmt: (v: number) => fmtCurrency(v) },
    { label: "Budget Increase Max", key: "budget_increase_max", fmt: (v: number) => fmtCurrency(v) },
    { label: "Negative Min Clicks", key: "negative_min_clicks", fmt: (v: number) => v.toString() },
    { label: "Negative Min Spend", key: "negative_min_spend", fmt: (v: number) => fmtCurrency(v) },
  ];

  return (
    <div className="space-y-8">
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all ${
            toast.type === "success"
              ? "bg-success/20 text-success border border-success/30"
              : "bg-danger/20 text-danger border border-danger/30"
          }`}
        >
          {toast.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold mb-1">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage product targets and view rule parameters</p>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Product Family Targets</h2>
            <Button onClick={handleSave} disabled={saving} className="bg-purple hover:bg-purple/80 text-white">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Family</TableHead>
                <TableHead>Target CPA ($)</TableHead>
                <TableHead>Target ACoS (%)</TableHead>
                <TableHead>Priority</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(targets).map(([name, val]) => (
                <TableRow key={name}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="0.5"
                      value={val.target_cpa}
                      onChange={(e) => updateTarget(name, "target_cpa", e.target.value)}
                      className="w-24 bg-secondary"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="1"
                      value={val.target_acos}
                      onChange={(e) => updateTarget(name, "target_acos", e.target.value)}
                      className="w-24 bg-secondary"
                    />
                  </TableCell>
                  <TableCell>
                    <select
                      value={val.priority}
                      onChange={(e) => updateTarget(name, "priority", e.target.value)}
                      className="bg-secondary text-foreground border border-border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-4">Rule Parameters</h2>
          <p className="text-sm text-muted-foreground mb-4">
            These parameters control the engine&apos;s decision thresholds. Read-only in the UI.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {ruleParams.map((p) => (
              <div key={p.key} className="bg-secondary/50 rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">{p.label}</p>
                <p className="text-sm font-semibold">{p.fmt(data.defaults[p.key])}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-3">About</h2>
          <div className="space-y-2 text-sm">
            <div className="flex gap-3">
              <span className="text-muted-foreground w-32">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex gap-3">
              <span className="text-muted-foreground w-32">Phase</span>
              <Badge variant="outline" className="bg-purple/15 text-purple border-purple/30">Phase 1 — Observer</Badge>
            </div>
            <div className="flex gap-3">
              <span className="text-muted-foreground w-32">Mode</span>
              <span className="font-medium">Read-only recommendations (no auto-execution)</span>
            </div>
            <div className="flex gap-3">
              <span className="text-muted-foreground w-32">Engine</span>
              <span className="font-medium">Amazon Ads Command Center</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
