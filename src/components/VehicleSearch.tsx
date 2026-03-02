"use client";

import { useState, useMemo } from "react";
import { vehicles, Vehicle } from "@/data/vehicles";
import { Search, ChevronDown, X } from "lucide-react";

interface VehicleSearchProps {
  onSelect: (vehicle: Vehicle) => void;
  selectedVehicle?: Vehicle | null;
  label?: string;
}

export default function VehicleSearch({ onSelect, selectedVehicle, label }: VehicleSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");

  const makes = useMemo(() => [...new Set(vehicles.map(v => v.make))].sort(), []);

  const models = useMemo(() => {
    if (!selectedMake) return [];
    return [...new Set(vehicles.filter(v => v.make === selectedMake).map(v => v.model))].sort();
  }, [selectedMake]);

  const trims = useMemo(() => {
    if (!selectedMake || !selectedModel) return [];
    return vehicles.filter(v => v.make === selectedMake && v.model === selectedModel);
  }, [selectedMake, selectedModel]);

  const filteredVehicles = useMemo(() => {
    if (!searchQuery) return vehicles.slice(0, 10);
    const q = searchQuery.toLowerCase();
    return vehicles.filter(
      v =>
        `${v.year} ${v.make} ${v.model} ${v.trim}`.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [searchQuery]);

  const handleClear = () => {
    setSelectedMake("");
    setSelectedModel("");
    setSearchQuery("");
  };

  if (selectedVehicle) {
    return (
      <div className="relative">
        {label && <label className="block text-sm font-medium text-neutral mb-2">{label}</label>}
        <div className="flex items-center gap-3 p-4 bg-surface border border-border rounded-xl">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <span className="text-lg">🚗</span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-foreground">
              {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
            </p>
            <p className="text-sm text-neutral">{selectedVehicle.trim} &bull; {selectedVehicle.engine}</p>
          </div>
          <button
            onClick={() => {
              onSelect(null as unknown as Vehicle);
              handleClear();
            }}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-neutral" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {label && <label className="block text-sm font-medium text-neutral">{label}</label>}

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
            setSelectedMake("");
            setSelectedModel("");
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search vehicles... (e.g., 2025 Toyota Camry)"
          className="w-full pl-12 pr-4 py-3.5 bg-surface border border-border rounded-xl text-foreground placeholder:text-neutral focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
        />
        {searchQuery && (
          <button
            onClick={() => { setSearchQuery(""); setIsOpen(false); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded"
          >
            <X className="w-4 h-4 text-neutral" />
          </button>
        )}
      </div>

      {/* Dropdown search results */}
      {isOpen && searchQuery && (
        <div className="bg-surface border border-border rounded-xl shadow-lg overflow-hidden animate-fade-in">
          {filteredVehicles.length === 0 ? (
            <p className="p-4 text-sm text-neutral">No vehicles found matching &quot;{searchQuery}&quot;</p>
          ) : (
            filteredVehicles.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  onSelect(v);
                  setIsOpen(false);
                  setSearchQuery("");
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors text-left"
              >
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-sm">
                  {v.bodyStyle === "Truck" ? "🛻" : v.bodyStyle === "SUV" ? "🚙" : v.fuelType === "electric" ? "⚡" : "🚗"}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{v.year} {v.make} {v.model} {v.trim}</p>
                  <p className="text-xs text-neutral">{v.engine} &bull; ${v.msrp.toLocaleString()} MSRP</p>
                </div>
                <span className="text-xs text-neutral bg-muted px-2 py-1 rounded">{v.bodyStyle}</span>
              </button>
            ))
          )}
        </div>
      )}

      {/* Cascading dropdowns */}
      {!searchQuery && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Make */}
          <div className="relative">
            <select
              value={selectedMake}
              onChange={(e) => {
                setSelectedMake(e.target.value);
                setSelectedModel("");
              }}
              className="w-full appearance-none px-4 py-3 bg-surface border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary pr-10"
            >
              <option value="">Select Make</option>
              {makes.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral pointer-events-none" />
          </div>

          {/* Model */}
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={!selectedMake}
              className="w-full appearance-none px-4 py-3 bg-surface border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary pr-10 disabled:opacity-50"
            >
              <option value="">Select Model</option>
              {models.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral pointer-events-none" />
          </div>

          {/* Trim */}
          <div className="relative">
            <select
              disabled={!selectedModel}
              onChange={(e) => {
                const vehicle = vehicles.find(v => v.id === e.target.value);
                if (vehicle) onSelect(vehicle);
              }}
              className="w-full appearance-none px-4 py-3 bg-surface border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary pr-10 disabled:opacity-50"
            >
              <option value="">Select Trim</option>
              {trims.map(v => (
                <option key={v.id} value={v.id}>
                  {v.trim} — ${v.msrp.toLocaleString()}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
}
