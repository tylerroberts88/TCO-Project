"use client";

import { TCOResult } from "@/lib/tco-calculator";
import { formatCurrency, getConfidenceColor, getConfidenceLabel } from "@/lib/utils";
import InfoTooltip from "./InfoTooltip";
import {
  DollarSign,
  TrendingDown,
  Fuel,
  Wrench,
  Shield,
  Receipt,
  CreditCard,
  Info,
  ChevronDown,
  ChevronUp,
  BarChart3,
} from "lucide-react";
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

interface TCODashboardProps {
  result: TCOResult;
  onFindSimilar?: () => void;
}

const COST_COLORS = {
  depreciation: "#3B82F6",
  fuel: "#10B981",
  maintenance: "#F59E0B",
  insurance: "#8B5CF6",
  taxesAndFees: "#EC4899",
  financing: "#6366F1",
};

const COST_LABELS: Record<string, string> = {
  depreciation: "Depreciation",
  fuel: "Fuel / Energy",
  maintenance: "Maintenance & Repairs",
  insurance: "Insurance",
  taxesAndFees: "Taxes & Fees",
  financing: "Financing",
};

const COST_TOOLTIPS: Record<string, string> = {
  depreciation: "The loss in your vehicle's market value over time. This is typically the single largest ownership cost. Calculated from historical resale data for this make, model, and segment.",
  fuel: "Total fuel or electricity costs over your ownership period. Based on EPA fuel economy ratings and current regional energy prices, adjusted for your annual mileage.",
  maintenance: "Scheduled maintenance (oil changes, brake pads, tire rotations) plus statistically predicted unscheduled repairs. Costs increase as the vehicle ages, especially after warranty expiration.",
  insurance: "Estimated annual premiums based on the vehicle's safety ratings, value, theft rates, and your region's insurance cost index. Individual rates vary by driver profile and coverage level.",
  taxesAndFees: "Includes one-time sales tax at purchase plus recurring annual registration, title fees, and any state-specific charges like emissions testing.",
  financing: "Total interest paid over the life of your auto loan. Based on the loan amount, APR, and term length. Cash buyers can consider opportunity cost of tying up capital.",
};

const COST_ICONS: Record<string, React.ReactNode> = {
  depreciation: <TrendingDown className="w-5 h-5" />,
  fuel: <Fuel className="w-5 h-5" />,
  maintenance: <Wrench className="w-5 h-5" />,
  insurance: <Shield className="w-5 h-5" />,
  taxesAndFees: <Receipt className="w-5 h-5" />,
  financing: <CreditCard className="w-5 h-5" />,
};

export default function TCODashboard({ result, onFindSimilar }: TCODashboardProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [chartType, setChartType] = useState<"bar" | "pie">("bar");

  const { breakdown, yearlyBreakdown, confidence, vehicle } = result;

  // Pie chart data
  const pieData = Object.entries(breakdown)
    .filter(([, value]) => value > 0)
    .map(([key, value]) => ({
      name: COST_LABELS[key],
      value,
      color: COST_COLORS[key as keyof typeof COST_COLORS],
    }));

  // Stacked bar data
  const barData = yearlyBreakdown.map((y) => ({
    name: `Year ${y.year}`,
    Depreciation: y.depreciation,
    Fuel: y.fuel,
    Maintenance: y.maintenance,
    Insurance: y.insurance,
    "Taxes & Fees": y.taxesAndFees,
    Financing: y.financing,
  }));

  // Cumulative line data
  const lineData = yearlyBreakdown.map((y) => ({
    name: `Year ${y.year}`,
    "Total Cost": y.cumulativeTotal,
    "Vehicle Value": y.vehicleValue,
  }));

  const comparedToAvg = result.totalTCO - result.categoryAverage;
  const comparedPct = ((comparedToAvg / result.categoryAverage) * 100).toFixed(0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Card */}
      <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg text-neutral font-medium flex items-center gap-1.5">
              {result.inputs.ownershipYears}-Year Total Cost of Ownership
              <InfoTooltip
                size="md"
                content="TCO includes every cost of owning this vehicle beyond the sticker price: depreciation, fuel, maintenance, insurance, taxes, fees, and financing. This is the true cost of ownership over your selected period."
              />
            </h2>
            <p className="text-4xl sm:text-5xl font-bold text-foreground mt-1">
              {formatCurrency(result.totalTCO)}
            </p>
          </div>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${getConfidenceColor(confidence.overall)}`}>
            <div className="w-2 h-2 rounded-full bg-current" />
            {getConfidenceLabel(confidence.overall)}
            <InfoTooltip content="Confidence reflects data quality and source freshness. High = multiple verified sources; Medium = estimated from category averages; Low = limited data available." />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-neutral flex items-center gap-1">
              Monthly Equivalent
              <InfoTooltip content="Your total cost of ownership divided evenly across all months. This is what this vehicle truly costs you per month — not just the loan payment, but everything." />
            </p>
            <p className="text-xl font-bold text-foreground">{formatCurrency(result.monthlyEquivalent)}</p>
          </div>
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-neutral flex items-center gap-1">
              Cost Per Mile
              <InfoTooltip content="Total ownership cost divided by total miles driven. Useful for comparing vehicles with different usage patterns, or for budgeting rideshare/business mileage deductions." />
            </p>
            <p className="text-xl font-bold text-foreground">${result.costPerMile.toFixed(2)}</p>
          </div>
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-neutral flex items-center gap-1">
              vs Category Average
              <InfoTooltip content={`Compares this vehicle's TCO against the average for its category (${vehicle.bodyStyle.toLowerCase()}s in the ${vehicle.msrp > 45000 ? "luxury" : vehicle.msrp > 30000 ? "mid-range" : "economy"} segment). Negative means it costs less than average to own.`} />
            </p>
            <p className={`text-xl font-bold ${comparedToAvg <= 0 ? "text-success" : "text-warning"}`}>
              {comparedToAvg <= 0 ? "" : "+"}{comparedPct}%
            </p>
          </div>
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-neutral flex items-center gap-1">
              MSRP
              <InfoTooltip content="Manufacturer's Suggested Retail Price — the base sticker price before dealer markups, incentives, or negotiations. Your actual purchase price may differ." />
            </p>
            <p className="text-xl font-bold text-foreground">{formatCurrency(vehicle.msrp)}</p>
          </div>
        </div>
      </div>

      {/* Cost Breakdown Chart */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Cost Breakdown
            <InfoTooltip content="Shows how your total ownership cost is distributed across categories. Bar view shows year-by-year progression; Donut view shows overall proportions. Hover over any segment for exact dollar amounts." />
          </h3>
          <div className="flex bg-muted rounded-lg p-1">
            <button
              onClick={() => setChartType("bar")}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                chartType === "bar" ? "bg-surface text-foreground shadow-sm" : "text-neutral"
              }`}
            >
              Bar
            </button>
            <button
              onClick={() => setChartType("pie")}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                chartType === "pie" ? "bg-surface text-foreground shadow-sm" : "text-neutral"
              }`}
            >
              Donut
            </button>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "bar" ? (
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fill: "var(--neutral)", fontSize: 12 }} />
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
                <Legend />
                <Bar dataKey="Depreciation" stackId="a" fill={COST_COLORS.depreciation} radius={[0, 0, 0, 0]} />
                <Bar dataKey="Fuel" stackId="a" fill={COST_COLORS.fuel} />
                <Bar dataKey="Maintenance" stackId="a" fill={COST_COLORS.maintenance} />
                <Bar dataKey="Insurance" stackId="a" fill={COST_COLORS.insurance} />
                <Bar dataKey="Taxes & Fees" stackId="a" fill={COST_COLORS.taxesAndFees} />
                <Bar dataKey="Financing" stackId="a" fill={COST_COLORS.financing} radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                  formatter={(value) => typeof value === "number" ? formatCurrency(value) : value}
                />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Year-by-Year Timeline */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-1 flex items-center gap-2">
          Cumulative Cost & Vehicle Value
          <InfoTooltip content="The blue area shows your total accumulated ownership costs over time. The green area shows your vehicle's estimated resale value. When the blue line rises steeply while green drops, ownership is getting expensive — a signal it may be time to consider selling." />
        </h3>
        <p className="text-sm text-neutral mb-6">Hover over the chart to see exact values at each year.</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill: "var(--neutral)", fontSize: 12 }} />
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
              <Legend />
              <Area
                type="monotone"
                dataKey="Total Cost"
                stroke={COST_COLORS.depreciation}
                fill={COST_COLORS.depreciation}
                fillOpacity={0.1}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="Vehicle Value"
                stroke={COST_COLORS.fuel}
                fill={COST_COLORS.fuel}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(breakdown).map(([key, value]) => {
          if (value === 0 && key === "financing") return null;
          const isExpanded = expandedCategory === key;
          const pct = ((value / result.totalTCO) * 100).toFixed(1);
          const confKey = key as keyof typeof confidence;

          return (
            <div
              key={key}
              className="bg-surface border border-border rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : key)}
                className="w-full p-4 flex items-center gap-3 text-left hover:bg-muted/50 transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${COST_COLORS[key as keyof typeof COST_COLORS]}20`, color: COST_COLORS[key as keyof typeof COST_COLORS] }}
                >
                  {COST_ICONS[key]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-neutral flex items-center gap-1">
                    {COST_LABELS[key]}
                    <InfoTooltip content={COST_TOOLTIPS[key]} />
                  </p>
                  <p className="text-lg font-bold text-foreground">{formatCurrency(value)}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm text-neutral">{pct}%</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-neutral mt-1 ml-auto" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral mt-1 ml-auto" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-border pt-3 animate-fade-in">
                  {confidence[confKey] && (
                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium mb-2 ${getConfidenceColor(confidence[confKey])}`}>
                      {getConfidenceLabel(confidence[confKey])}
                    </div>
                  )}
                  <div className="space-y-2 text-sm text-neutral">
                    {key === "depreciation" && (
                      <>
                        <p>Based on historical depreciation curves for {result.vehicle.bodyStyle.toLowerCase()}s in the {result.vehicle.msrp > 45000 ? "luxury" : result.vehicle.msrp > 30000 ? "mid-range" : "economy"} segment.</p>
                        <p>Adjusted for {result.inputs.annualMiles.toLocaleString()} miles/year driving pattern.</p>
                        <p className="text-xs">Annual cost: {formatCurrency(value / result.inputs.ownershipYears)}</p>
                      </>
                    )}
                    {key === "fuel" && (
                      <>
                        <p>{result.vehicle.fuelType === "electric" ? "Electricity" : "Fuel"} costs based on {result.vehicle.mpgCombined} {result.vehicle.fuelType === "electric" ? "MPGe" : "MPG"} combined.</p>
                        <p>Regional {result.vehicle.fuelType === "electric" ? "electricity rate" : "fuel price"}: {result.vehicle.fuelType === "electric" ? `$${result.regional.electricityRateKwh}/kWh` : `$${result.regional.fuelPriceRegular}/gal`}.</p>
                        <p className="text-xs">Annual cost: {formatCurrency(value / result.inputs.ownershipYears)}</p>
                      </>
                    )}
                    {key === "maintenance" && (
                      <>
                        <p>Includes scheduled maintenance and projected unscheduled repairs.</p>
                        <p>Regional labor rate: ${result.regional.laborRatePerHour}/hr.</p>
                        <p className="text-xs">Annual cost: {formatCurrency(value / result.inputs.ownershipYears)}</p>
                      </>
                    )}
                    {key === "insurance" && (
                      <>
                        <p>Estimated from safety ratings, vehicle value, and regional insurance cost index ({result.regional.insuranceCostIndex.toFixed(2)}).</p>
                        <p className="text-xs">Annual cost: {formatCurrency(value / result.inputs.ownershipYears)}</p>
                      </>
                    )}
                    {key === "taxesAndFees" && (
                      <>
                        <p>Sales tax rate: {(result.regional.salesTaxRate * 100).toFixed(1)}%</p>
                        <p>Annual registration: {formatCurrency(result.regional.registrationFeeAnnual)}</p>
                      </>
                    )}
                    {key === "financing" && (
                      <>
                        <p>Based on {((result.inputs.interestRate || 0.065) * 100).toFixed(1)}% APR over {result.inputs.loanTerm || 60} months.</p>
                        <p>Total interest paid on loan amount.</p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Find Similar Button */}
      {onFindSimilar && (
        <div className="text-center">
          <button
            onClick={onFindSimilar}
            className="px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors"
          >
            Find Similar Vehicles by TCO
          </button>
        </div>
      )}
    </div>
  );
}
