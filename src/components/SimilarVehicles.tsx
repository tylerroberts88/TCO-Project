"use client";

import { TCOResult } from "@/lib/tco-calculator";
import { formatCurrency } from "@/lib/utils";
import InfoTooltip from "./InfoTooltip";
import { ArrowRight, Repeat } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface SimilarVehiclesProps {
  results: TCOResult[];
  targetTCO: number;
  targetVehicle: { make: string; model: string; trim: string; bodyStyle: string };
}

export default function SimilarVehicles({ results, targetTCO, targetVehicle }: SimilarVehiclesProps) {
  const [mode, setMode] = useState<"cross" | "same">("cross");

  const filtered = mode === "same"
    ? results.filter(r => r.vehicle.bodyStyle === targetVehicle.bodyStyle)
    : results;

  if (results.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-8 text-center">
        <Repeat className="w-12 h-12 text-neutral mx-auto mb-3" />
        <p className="text-lg font-medium text-foreground">No similar vehicles found</p>
        <p className="text-sm text-neutral mt-1">Try adjusting your parameters for more matches.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          Similar Vehicles by Total Cost
          <InfoTooltip size="md" content="Vehicles with a similar total cost of ownership (within 15%), even if the sticker prices are very different. A $28K Honda can cost the same to own as a $35K BMW when you factor in all costs." />
        </h3>
        <div className="flex bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode("cross")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              mode === "cross" ? "bg-surface text-foreground shadow-sm" : "text-neutral"
            }`}
          >
            Cross-Category
          </button>
          <button
            onClick={() => setMode("same")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              mode === "same" ? "bg-surface text-foreground shadow-sm" : "text-neutral"
            }`}
          >
            Same Category
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => {
          const tcoDiff = r.totalTCO - targetTCO;
          const msrpDiff = r.vehicle.msrp - (targetVehicle as unknown as { msrp: number }).msrp;
          const bodyEmoji = r.vehicle.bodyStyle === "Truck" ? "🛻" : r.vehicle.bodyStyle === "SUV" ? "🚙" : r.vehicle.fuelType === "electric" ? "⚡" : "🚗";

          // Find biggest cost advantage
          let advantage = "";
          const targetBreakdown = results[0]?.breakdown;
          if (targetBreakdown) {
            const diffs = {
              fuel: r.breakdown.fuel,
              maintenance: r.breakdown.maintenance,
              insurance: r.breakdown.insurance,
              depreciation: r.breakdown.depreciation,
            };
            const best = Object.entries(diffs).sort(([, a], [, b]) => a - b)[0];
            if (best) {
              const labels: Record<string, string> = {
                fuel: "fuel costs",
                maintenance: "maintenance",
                insurance: "insurance",
                depreciation: "depreciation",
              };
              advantage = `Lower ${labels[best[0]]}`;
            }
          }

          return (
            <div
              key={r.vehicleId}
              className="bg-surface border border-border rounded-xl p-5 hover:border-primary/50 transition-colors group"
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="text-2xl">{bodyEmoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {r.vehicle.year} {r.vehicle.make} {r.vehicle.model}
                  </p>
                  <p className="text-sm text-neutral">{r.vehicle.trim}</p>
                </div>
                {r.vehicle.bodyStyle !== targetVehicle.bodyStyle && (
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
                    {r.vehicle.bodyStyle}
                  </span>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral flex items-center gap-1">MSRP <InfoTooltip content="Sticker price before negotiation. Compare this to TCO — a lower MSRP doesn't always mean lower ownership cost." /></span>
                  <span className="font-medium text-foreground">{formatCurrency(r.vehicle.msrp)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral flex items-center gap-1">5-Year TCO <InfoTooltip content="Total cost of owning this vehicle for 5 years, including depreciation, fuel, maintenance, insurance, taxes, and financing." /></span>
                  <span className="font-bold text-foreground">{formatCurrency(r.totalTCO)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral flex items-center gap-1">Monthly <InfoTooltip content="TCO divided by months of ownership. This is the true monthly cost — not just a loan payment." /></span>
                  <span className="font-medium text-foreground">{formatCurrency(r.monthlyEquivalent)}/mo</span>
                </div>
              </div>

              <div className={`text-xs font-medium px-2 py-1 rounded inline-flex items-center gap-1 mb-3 ${
                tcoDiff <= 0 ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              }`}>
                {tcoDiff <= 0 ? `${formatCurrency(Math.abs(tcoDiff))} less to own` : `${formatCurrency(tcoDiff)} more to own`}
                <InfoTooltip content={tcoDiff <= 0 ? "This vehicle costs less to own over 5 years than your selected vehicle, even though the sticker price may differ." : "This vehicle costs slightly more to own, but may offer different advantages in specific cost categories."} />
              </div>

              {advantage && (
                <p className="text-xs text-primary mb-3">{advantage}</p>
              )}

              <Link
                href={`/analysis?vehicle=${r.vehicleId}`}
                className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-lg transition-colors"
              >
                View Full Analysis
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
