"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { vehicles, Vehicle } from "@/data/vehicles";
import { calculateTCO } from "@/lib/tco-calculator";
import { formatCurrency } from "@/lib/utils";
import VehicleSearch from "@/components/VehicleSearch";
import ChatPanel from "@/components/ChatPanel";
import {
  Calculator,
  ArrowLeftRight,
  Car,
  TrendingDown,
  Shield,
  Fuel,
  BarChart3,
  Sparkles,
  ChevronRight,
  Zap,
  Search,
} from "lucide-react";
import Link from "next/link";

const trendingVehicles = [
  vehicles.find(v => v.id === "2025-toyota-camry-le")!,
  vehicles.find(v => v.id === "2025-tesla-model3-lr")!,
  vehicles.find(v => v.id === "2025-honda-crv-exl")!,
  vehicles.find(v => v.id === "2025-ford-f150-xlt")!,
  vehicles.find(v => v.id === "2025-bmw-3series-330i")!,
  vehicles.find(v => v.id === "2025-hyundai-tucson-sel")!,
].filter(Boolean);

const featuredComparisons = [
  {
    title: "Economy Sedan Showdown",
    vehicles: ["2025-toyota-camry-le", "2025-honda-civic-sport"],
    description: "Which reliable sedan costs less to own over 5 years?",
  },
  {
    title: "EV vs Gas SUV",
    vehicles: ["2025-tesla-modely-lr", "2025-toyota-rav4-xle"],
    description: "Does going electric really save money?",
  },
  {
    title: "Luxury vs Value",
    vehicles: ["2025-bmw-3series-330i", "2025-honda-accord-sport"],
    description: "A $13K MSRP gap — but what about total cost?",
  },
];

export default function Home() {
  const router = useRouter();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const handleAnalyze = () => {
    if (selectedVehicle) {
      router.push(`/analysis?vehicle=${selectedVehicle.id}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Vehicle Intelligence
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-4">
              The True Cost of{" "}
              <span className="text-primary">Owning a Car</span>
            </h1>
            <p className="text-lg sm:text-xl text-neutral max-w-2xl mx-auto">
              Sticker price is just the beginning. See the complete financial picture —
              maintenance, fuel, insurance, depreciation, and more — before you buy.
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto">
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg">
              <VehicleSearch
                onSelect={setSelectedVehicle}
                selectedVehicle={selectedVehicle}
              />
              {selectedVehicle && (
                <button
                  onClick={handleAnalyze}
                  className="w-full mt-4 px-6 py-3.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 text-lg"
                >
                  <Calculator className="w-5 h-5" />
                  Calculate Total Cost of Ownership
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              More Than Just a Price Tag
            </h2>
            <p className="text-neutral mt-2 max-w-xl mx-auto">
              We calculate every cost of vehicle ownership so you can make an informed decision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: TrendingDown, title: "Depreciation Modeling", desc: "Year-by-year value loss based on historical data for your specific make and model." },
              { icon: Fuel, title: "Fuel & Energy Costs", desc: "Real fuel prices by ZIP code. EV electricity costs included. Updated daily." },
              { icon: Shield, title: "Insurance Estimates", desc: "Based on safety ratings, vehicle value, and regional cost indices." },
              { icon: BarChart3, title: "Maintenance Forecast", desc: "Scheduled and predicted repair costs across the full ownership period." },
            ].map((feature) => (
              <div key={feature.title} className="bg-surface border border-border rounded-xl p-6 hover:border-primary/30 transition-colors">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-neutral">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/analysis"
              className="bg-surface border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
                <Calculator className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">TCO Calculator</h3>
              <p className="text-sm text-neutral mb-4">
                Get a complete cost breakdown for any vehicle. See depreciation, fuel, maintenance, insurance, and more.
              </p>
              <span className="text-sm font-medium text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                Start Analysis <ChevronRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/lease"
              className="bg-surface border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4">
                <ArrowLeftRight className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Lease vs. Buy</h3>
              <p className="text-sm text-neutral mb-4">
                Compare leasing and buying with real numbers. Plus, get end-of-lease decision guidance.
              </p>
              <span className="text-sm font-medium text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                Compare Options <ChevronRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/compare"
              className="bg-surface border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Compare Vehicles</h3>
              <p className="text-sm text-neutral mb-4">
                Side-by-side TCO comparison. Discover vehicles you never considered that cost the same to own.
              </p>
              <span className="text-sm font-medium text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                Compare Now <ChevronRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Vehicles */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-8">Most Analyzed Vehicles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingVehicles.map((v) => {
              const tco = calculateTCO({
                vehicle: v,
                zipCode: "00000",
                annualMiles: 12000,
                ownershipYears: 5,
                isNew: true,
              });

              return (
                <Link
                  key={v.id}
                  href={`/analysis?vehicle=${v.id}`}
                  className="bg-surface border border-border rounded-xl p-5 hover:border-primary/50 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">
                      {v.bodyStyle === "Truck" ? "🛻" : v.bodyStyle === "SUV" ? "🚙" : v.fuelType === "electric" ? "⚡" : "🚗"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {v.year} {v.make} {v.model}
                      </p>
                      <p className="text-sm text-neutral">{v.trim}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-neutral">5-Year TCO</p>
                      <p className="text-lg font-bold text-foreground">{formatCurrency(tco.totalTCO)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral">MSRP</p>
                      <p className="text-sm font-medium text-neutral">{formatCurrency(v.msrp)}</p>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-neutral">
                    {formatCurrency(tco.monthlyEquivalent)}/mo &bull; ${tco.costPerMile}/mi
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Comparisons */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-8">Featured Comparisons</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredComparisons.map((comp) => {
              const v1 = vehicles.find(v => v.id === comp.vehicles[0]);
              const v2 = vehicles.find(v => v.id === comp.vehicles[1]);
              if (!v1 || !v2) return null;

              const tco1 = calculateTCO({ vehicle: v1, zipCode: "00000", annualMiles: 12000, ownershipYears: 5, isNew: true });
              const tco2 = calculateTCO({ vehicle: v2, zipCode: "00000", annualMiles: 12000, ownershipYears: 5, isNew: true });

              return (
                <Link
                  key={comp.title}
                  href={`/compare?v1=${comp.vehicles[0]}&v2=${comp.vehicles[1]}`}
                  className="bg-surface border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors"
                >
                  <h3 className="font-semibold text-foreground mb-1">{comp.title}</h3>
                  <p className="text-sm text-neutral mb-4">{comp.description}</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-foreground">{v1.make} {v1.model}</span>
                      <span className="text-sm font-bold text-foreground">{formatCurrency(tco1.totalTCO)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-foreground">{v2.make} {v2.model}</span>
                      <span className="text-sm font-bold text-foreground">{formatCurrency(tco2.totalTCO)}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-medium text-primary text-center">
                    {formatCurrency(Math.abs(tco1.totalTCO - tco2.totalTCO))} difference over 5 years
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to See the Full Picture?
          </h2>
          <p className="text-lg text-neutral mb-8">
            Stop guessing. Start with real data. Get your personalized TCO analysis in under 60 seconds.
          </p>
          <Link
            href="/analysis"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors text-lg"
          >
            <Search className="w-5 h-5" />
            Analyze a Vehicle
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Car className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-foreground">CarSmart</span>
            </div>
            <p className="text-sm text-neutral">
              Vehicle cost data is estimated and should be used for informational purposes only.
            </p>
          </div>
        </div>
      </footer>

      <ChatPanel />
    </div>
  );
}
