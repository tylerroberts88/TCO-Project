"use client";

import { useState, useEffect, Suspense } from "react";

function NumberInput({ value, onChange, className }: {
  value: number;
  onChange: (v: number) => void;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  const [localValue, setLocalValue] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  if (!isFocused && String(value) !== localValue) {
    setLocalValue(String(value));
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      value={isFocused ? localValue : value}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "" || /^\d*$/.test(raw)) {
          setLocalValue(raw);
          const num = Number(raw);
          if (raw !== "" && !isNaN(num)) {
            onChange(num);
          }
        }
      }}
      onFocus={() => {
        setIsFocused(true);
        setLocalValue(String(value));
      }}
      onBlur={() => {
        setIsFocused(false);
        const num = Number(localValue);
        if (localValue === "" || isNaN(num)) {
          setLocalValue(String(value));
        } else {
          onChange(num);
        }
      }}
      className={className}
    />
  );
}
import { useSearchParams } from "next/navigation";
import { vehicles, Vehicle, findVehicleById } from "@/data/vehicles";
import { calculateTCO, TCOResult } from "@/lib/tco-calculator";
import { formatCurrency } from "@/lib/utils";
import VehicleSearch from "@/components/VehicleSearch";
import ChatPanel from "@/components/ChatPanel";
import InfoTooltip from "@/components/InfoTooltip";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";

function CompareContent() {
  const searchParams = useSearchParams();
  const v1Param = searchParams.get("v1");
  const v2Param = searchParams.get("v2");

  const [vehicle1, setVehicle1] = useState<Vehicle | null>(null);
  const [vehicle2, setVehicle2] = useState<Vehicle | null>(null);
  const [vehicle3, setVehicle3] = useState<Vehicle | null>(null);
  const [zipCode, setZipCode] = useState("00000");
  const [annualMiles, setAnnualMiles] = useState(12000);
  const [ownershipYears, setOwnershipYears] = useState(5);
  const [results, setResults] = useState<TCOResult[]>([]);

  useEffect(() => {
    if (v1Param) {
      const v = findVehicleById(v1Param);
      if (v) setVehicle1(v);
    }
    if (v2Param) {
      const v = findVehicleById(v2Param);
      if (v) setVehicle2(v);
    }
  }, [v1Param, v2Param]);

  useEffect(() => {
    if (vehicle1 && vehicle2) {
      handleCompare();
    }
  }, [vehicle1, vehicle2]);

  const handleCompare = () => {
    const selectedVehicles = [vehicle1, vehicle2, vehicle3].filter(Boolean) as Vehicle[];
    if (selectedVehicles.length < 2) return;

    const tcoResults = selectedVehicles.map(v =>
      calculateTCO({
        vehicle: v,
        zipCode,
        annualMiles,
        ownershipYears,
        isNew: true,
      })
    );
    setResults(tcoResults);
  };

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B"];

  const comparisonBarData = results.length > 0
    ? [
        { name: "Depreciation", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.depreciation])) },
        { name: "Fuel", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.fuel])) },
        { name: "Maintenance", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.maintenance])) },
        { name: "Insurance", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.insurance])) },
        { name: "Taxes & Fees", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.taxesAndFees])) },
        { name: "Financing", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, r.breakdown.financing])) },
      ]
    : [];

  // Radar chart data - normalize values to 0-100 scale
  const radarData = results.length > 0
    ? (() => {
        const maxVals = {
          mpg: Math.max(...results.map(r => r.vehicle.mpgCombined)),
          safety: 5,
          depreciation: Math.max(...results.map(r => r.breakdown.depreciation)),
          maintenance: Math.max(...results.map(r => r.breakdown.maintenance)),
          fuelCost: Math.max(...results.map(r => r.breakdown.fuel)),
        };
        return [
          { metric: "Fuel Efficiency", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, Math.round((r.vehicle.mpgCombined / maxVals.mpg) * 100)])) },
          { metric: "Safety Rating", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, (r.vehicle.safetyRating / maxVals.safety) * 100])) },
          { metric: "Value Retention", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, Math.round((1 - r.breakdown.depreciation / (maxVals.depreciation * 1.2)) * 100)])) },
          { metric: "Low Maintenance", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, Math.round((1 - r.breakdown.maintenance / (maxVals.maintenance * 1.2)) * 100)])) },
          { metric: "Fuel Savings", ...Object.fromEntries(results.map((r, i) => [`Vehicle ${i + 1}`, Math.round((1 - r.breakdown.fuel / (maxVals.fuelCost * 1.2)) * 100)])) },
        ];
      })()
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Compare Vehicles</h1>
        <p className="text-neutral mt-1">
          Side-by-side TCO comparison — see which vehicle truly costs less to own.
        </p>
      </div>

      {/* Vehicle Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-surface border border-border rounded-2xl p-5">
          <VehicleSearch
            onSelect={setVehicle1}
            selectedVehicle={vehicle1}
            label="Vehicle 1"
          />
        </div>
        <div className="bg-surface border border-border rounded-2xl p-5">
          <VehicleSearch
            onSelect={setVehicle2}
            selectedVehicle={vehicle2}
            label="Vehicle 2"
          />
        </div>
        <div className="bg-surface border border-border rounded-2xl p-5">
          <VehicleSearch
            onSelect={setVehicle3}
            selectedVehicle={vehicle3}
            label="Vehicle 3 (optional)"
          />
        </div>
      </div>

      {/* Parameters */}
      <div className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral mb-1.5">ZIP Code</label>
            <input
              type="text"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              maxLength={5}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral mb-1.5">Annual Miles</label>
            <NumberInput
              value={annualMiles}
              onChange={setAnnualMiles}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral mb-1.5">Ownership Period</label>
            <select
              value={ownershipYears}
              onChange={(e) => setOwnershipYears(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y) => (
                <option key={y} value={y}>{y} years</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleCompare}
          disabled={!vehicle1 || !vehicle2}
          className="mt-4 px-6 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Compare
        </button>
      </div>

      {/* Results */}
      {results.length >= 2 && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((r, i) => {
              const isLowest = r.totalTCO === Math.min(...results.map(res => res.totalTCO));
              return (
                <div
                  key={r.vehicleId}
                  className={`bg-surface border-2 rounded-2xl p-6 ${
                    isLowest ? "border-green-500" : "border-border"
                  }`}
                >
                  {isLowest && (
                    <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 text-sm font-medium mb-3">
                      <CheckCircle2 className="w-4 h-4" />
                      Lowest TCO
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[i] }}
                    />
                    <h3 className="font-semibold text-foreground text-sm">
                      {r.vehicle.year} {r.vehicle.make} {r.vehicle.model}
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1">
                    {formatCurrency(r.totalTCO)}
                  </p>
                  <p className="text-sm text-neutral mb-4">
                    {formatCurrency(r.monthlyEquivalent)}/mo &bull; ${r.costPerMile}/mi
                  </p>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">MSRP <InfoTooltip content="Manufacturer's Suggested Retail Price. Your actual purchase price may differ based on negotiation, incentives, and market conditions." /></span>
                      <span className="text-foreground font-medium">{formatCurrency(r.vehicle.msrp)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">Depreciation <InfoTooltip content="Estimated value loss over the ownership period. This is typically the largest cost and varies significantly by brand and model." /></span>
                      <span className="text-foreground">{formatCurrency(r.breakdown.depreciation)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">Fuel <InfoTooltip content={`Based on ${r.vehicle.mpgCombined} ${r.vehicle.fuelType === "electric" ? "MPGe" : "MPG"} combined and regional energy prices.`} /></span>
                      <span className="text-foreground">{formatCurrency(r.breakdown.fuel)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">Maintenance <InfoTooltip content="Scheduled services plus projected repairs. Increases as the vehicle ages and exits warranty coverage." /></span>
                      <span className="text-foreground">{formatCurrency(r.breakdown.maintenance)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">Insurance <InfoTooltip content="Estimated premiums based on safety ratings, vehicle value, and regional cost index. Individual rates vary by driver." /></span>
                      <span className="text-foreground">{formatCurrency(r.breakdown.insurance)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral flex items-center gap-1">Taxes & Fees <InfoTooltip content="Sales tax at purchase plus annual registration and state-specific fees over the ownership period." /></span>
                      <span className="text-foreground">{formatCurrency(r.breakdown.taxesAndFees)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparison Bar Chart */}
          <div className="bg-surface border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-6">Cost Category Comparison</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: "var(--neutral)", fontSize: 11 }} />
                  <YAxis
                    tick={{ fill: "var(--neutral)", fontSize: 12 }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      color: "var(--foreground)",
                    }}
                    formatter={(value) => typeof value === "number" ? formatCurrency(value) : value}
                  />
                  <Legend
                    formatter={(value, entry, index) => {
                      const r = results[index];
                      return r ? `${r.vehicle.make} ${r.vehicle.model}` : value;
                    }}
                  />
                  {results.map((_, i) => (
                    <Bar key={i} dataKey={`Vehicle ${i + 1}`} fill={COLORS[i]} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-surface border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-6">Vehicle Comparison Radar</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "var(--neutral)", fontSize: 11 }} />
                  {results.map((r, i) => (
                    <Radar
                      key={i}
                      name={`${r.vehicle.make} ${r.vehicle.model}`}
                      dataKey={`Vehicle ${i + 1}`}
                      stroke={COLORS[i]}
                      fill={COLORS[i]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      color: "var(--foreground)",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Spec Comparison Table */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            <h3 className="text-lg font-semibold text-foreground p-6 pb-0">Specifications</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-neutral font-medium">Spec</th>
                    {results.map((r, i) => (
                      <th key={r.vehicleId} className="text-left p-4 font-medium text-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                          {r.vehicle.make} {r.vehicle.model}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "MSRP", getValue: (r: TCOResult) => formatCurrency(r.vehicle.msrp) },
                    { label: "Engine", getValue: (r: TCOResult) => r.vehicle.engine },
                    { label: "Fuel Type", getValue: (r: TCOResult) => r.vehicle.fuelType },
                    { label: "MPG Combined", getValue: (r: TCOResult) => `${r.vehicle.mpgCombined} ${r.vehicle.fuelType === "electric" ? "MPGe" : "MPG"}` },
                    { label: "Drivetrain", getValue: (r: TCOResult) => r.vehicle.drivetrain },
                    { label: "Body Style", getValue: (r: TCOResult) => r.vehicle.bodyStyle },
                    { label: "Safety Rating", getValue: (r: TCOResult) => `${r.vehicle.safetyRating}/5` },
                    { label: "5-Year TCO", getValue: (r: TCOResult) => formatCurrency(r.totalTCO) },
                    { label: "Monthly Cost", getValue: (r: TCOResult) => `${formatCurrency(r.monthlyEquivalent)}/mo` },
                    { label: "Cost Per Mile", getValue: (r: TCOResult) => `$${r.costPerMile}` },
                  ].map((spec) => (
                    <tr key={spec.label} className="border-b border-border last:border-0">
                      <td className="p-4 text-neutral">{spec.label}</td>
                      {results.map((r) => (
                        <td key={r.vehicleId} className="p-4 text-foreground">
                          {spec.getValue(r)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <ChatPanel context={results[0]} />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="h-4 bg-muted rounded w-96" />
        </div>
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}
