"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { vehicles, Vehicle, findVehicleById } from "@/data/vehicles";
import { calculateTCO, findSimilarByTCO, TCOResult } from "@/lib/tco-calculator";
import VehicleSearch from "@/components/VehicleSearch";
import TCODashboard from "@/components/TCODashboard";
import SimilarVehicles from "@/components/SimilarVehicles";
import ChatPanel from "@/components/ChatPanel";
import { Calculator, MapPin, Gauge, Calendar, DollarSign, ChevronDown } from "lucide-react";

function NumberInput({ value, onChange, className }: {
  value: number;
  onChange: (v: number) => void;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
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

function AnalysisContent() {
  const searchParams = useSearchParams();
  const vehicleParam = searchParams.get("vehicle");

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [zipCode, setZipCode] = useState("00000");
  const [annualMiles, setAnnualMiles] = useState(12000);
  const [ownershipYears, setOwnershipYears] = useState(5);
  const [purchasePrice, setPurchasePrice] = useState<string>("");
  const [isNew, setIsNew] = useState(true);
  const [result, setResult] = useState<TCOResult | null>(null);
  const [similarResults, setSimilarResults] = useState<TCOResult[]>([]);
  const [showSimilar, setShowSimilar] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (vehicleParam) {
      const vehicle = findVehicleById(vehicleParam);
      if (vehicle) {
        setSelectedVehicle(vehicle);
        // Auto-analyze
        const tcoResult = calculateTCO({
          vehicle,
          zipCode,
          annualMiles,
          ownershipYears,
          isNew: true,
        });
        setResult(tcoResult);
      }
    }
  }, [vehicleParam]);

  const handleAnalyze = () => {
    if (!selectedVehicle) return;

    const tcoResult = calculateTCO({
      vehicle: selectedVehicle,
      zipCode,
      annualMiles,
      ownershipYears,
      purchasePrice: purchasePrice ? Number(purchasePrice) : undefined,
      isNew,
    });

    setResult(tcoResult);
    setShowSimilar(false);
    setSimilarResults([]);
  };

  const handleFindSimilar = () => {
    if (!result) return;
    const similar = findSimilarByTCO(
      result.totalTCO,
      result.vehicleId,
      vehicles,
      zipCode,
      annualMiles,
      ownershipYears,
      true
    );
    setSimilarResults(similar);
    setShowSimilar(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">TCO Calculator</h1>
        <p className="text-neutral mt-1">
          Get a complete cost breakdown for any vehicle over your ownership period.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-surface border border-border rounded-2xl p-6 mb-8">
        <VehicleSearch
          onSelect={(v) => {
            setSelectedVehicle(v);
            setResult(null);
            setShowSimilar(false);
          }}
          selectedVehicle={selectedVehicle}
          label="Select a Vehicle"
        />

        {selectedVehicle && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* ZIP Code */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral mb-2">
                  <MapPin className="w-4 h-4" /> ZIP Code
                </label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="Enter ZIP"
                  maxLength={5}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
              </div>

              {/* Annual Miles */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral mb-2">
                  <Gauge className="w-4 h-4" /> Annual Miles
                </label>
                <NumberInput
                  value={annualMiles}
                  onChange={setAnnualMiles}
                  min={1000}
                  max={100000}
                  step={1000}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
                <input
                  type="range"
                  value={annualMiles}
                  onChange={(e) => setAnnualMiles(Number(e.target.value))}
                  min={1000}
                  max={50000}
                  step={1000}
                  className="w-full mt-2"
                />
              </div>

              {/* Ownership Period */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral mb-2">
                  <Calendar className="w-4 h-4" /> Ownership Period
                </label>
                <select
                  value={ownershipYears}
                  onChange={(e) => setOwnershipYears(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary appearance-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y) => (
                    <option key={y} value={y}>{y} {y === 1 ? "year" : "years"}</option>
                  ))}
                </select>
              </div>

              {/* New vs Used */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral mb-2">
                  Condition
                </label>
                <div className="flex bg-muted rounded-xl p-1">
                  <button
                    onClick={() => setIsNew(true)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isNew ? "bg-surface text-foreground shadow-sm" : "text-neutral"
                    }`}
                  >
                    New
                  </button>
                  <button
                    onClick={() => setIsNew(false)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      !isNew ? "bg-surface text-foreground shadow-sm" : "text-neutral"
                    }`}
                  >
                    Used
                  </button>
                </div>
              </div>
            </div>

            {/* Advanced Options */}
            <div>
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1 text-sm text-neutral hover:text-foreground transition-colors"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
                Advanced Options
              </button>

              {showAdvanced && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-neutral mb-2">
                      <DollarSign className="w-4 h-4" /> Purchase Price (optional)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={purchasePrice}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "" || /^\d*$/.test(raw)) {
                          setPurchasePrice(raw);
                        }
                      }}
                      placeholder={`Default: $${selectedVehicle.msrp.toLocaleString()}`}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-foreground placeholder:text-neutral focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleAnalyze}
              className="w-full sm:w-auto px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors inline-flex items-center justify-center gap-2"
            >
              <Calculator className="w-5 h-5" />
              Calculate TCO
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <>
          <TCODashboard result={result} onFindSimilar={handleFindSimilar} />

          {showSimilar && (
            <div className="mt-8">
              <SimilarVehicles
                results={similarResults}
                targetTCO={result.totalTCO}
                targetVehicle={result.vehicle}
              />
            </div>
          )}
        </>
      )}

      <ChatPanel context={result} />
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="h-4 bg-muted rounded w-96" />
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    }>
      <AnalysisContent />
    </Suspense>
  );
}
