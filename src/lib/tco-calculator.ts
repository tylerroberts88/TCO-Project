import {
  Vehicle,
  getVehicleCategory,
  getDepreciationCategory,
  depreciationCurves,
  maintenanceCosts,
  insuranceCosts,
  realWorldMpgAdjustment,
  getRegionalFactors,
  RegionalCostFactors,
} from "@/data/vehicles";

export interface TCOInput {
  vehicle: Vehicle;
  zipCode: string;
  annualMiles: number;
  ownershipYears: number;
  purchasePrice?: number;
  isNew: boolean;
  downPayment?: number;
  interestRate?: number;
  loanTerm?: number; // months
}

export interface CostBreakdown {
  depreciation: number;
  fuel: number;
  maintenance: number;
  insurance: number;
  taxesAndFees: number;
  financing: number;
}

export interface YearlyBreakdown {
  year: number;
  depreciation: number;
  fuel: number;
  maintenance: number;
  insurance: number;
  taxesAndFees: number;
  financing: number;
  total: number;
  cumulativeTotal: number;
  vehicleValue: number;
}

export interface TCOResult {
  vehicleId: string;
  vehicle: Vehicle;
  totalTCO: number;
  monthlyEquivalent: number;
  costPerMile: number;
  categoryAverage: number;
  breakdown: CostBreakdown;
  yearlyBreakdown: YearlyBreakdown[];
  confidence: {
    overall: "high" | "medium" | "low";
    depreciation: "high" | "medium" | "low";
    fuel: "high" | "medium" | "low";
    maintenance: "high" | "medium" | "low";
    insurance: "high" | "medium" | "low";
    taxesAndFees: "high" | "medium" | "low";
  };
  regional: RegionalCostFactors;
  inputs: TCOInput;
}

export function calculateTCO(input: TCOInput): TCOResult {
  const { vehicle, zipCode, annualMiles, ownershipYears, isNew } = input;
  const category = getVehicleCategory(vehicle);
  const depCategory = getDepreciationCategory(vehicle);
  const regional = getRegionalFactors(zipCode);
  const purchasePrice = input.purchasePrice || vehicle.msrp;

  // Depreciation — use depreciation-specific category mapping
  const curve = depreciationCurves[depCategory] || depreciationCurves.midrange;
  let totalDepreciation = 0;
  const yearlyDepreciation: number[] = [];
  const vehicleValues: number[] = [purchasePrice];

  for (let i = 0; i < ownershipYears; i++) {
    const startRetention = i === 0 ? 1.0 : (curve[i - 1] || curve[curve.length - 1]);
    const endRetention = curve[i] || curve[curve.length - 1] * 0.9;
    const yearDep = purchasePrice * (startRetention - endRetention);
    // Adjust for mileage (higher miles = more depreciation)
    const mileageAdjustment = annualMiles / 12000;
    const adjustedDep = yearDep * (0.7 + 0.3 * mileageAdjustment);
    yearlyDepreciation.push(adjustedDep);
    totalDepreciation += adjustedDep;
    vehicleValues.push(purchasePrice * endRetention);
  }

  // Fuel costs — apply real-world MPG adjustment
  const mpgAdj = realWorldMpgAdjustment[category] || 0.90;
  const realWorldMpg = vehicle.mpgCombined * mpgAdj;

  let totalFuel = 0;
  const yearlyFuel: number[] = [];
  for (let i = 0; i < ownershipYears; i++) {
    let fuelCost: number;
    if (vehicle.fuelType === "electric") {
      // kWh per mile ≈ 33.7 / MPGe, adjusted for real-world efficiency
      const kwhPerMile = 33.7 / realWorldMpg;
      fuelCost = annualMiles * kwhPerMile * regional.electricityRateKwh;
    } else if (vehicle.fuelType === "hybrid" || vehicle.fuelType === "phev") {
      const gallonsPerYear = annualMiles / realWorldMpg;
      fuelCost = gallonsPerYear * regional.fuelPriceRegular;
    } else {
      const gallonsPerYear = annualMiles / realWorldMpg;
      // Luxury/sport vehicles require premium fuel
      const needsPremium = ["luxury", "luxuryplus", "luxurysuv", "sport"].includes(category);
      const fuelPrice = needsPremium ? regional.fuelPricePremium : regional.fuelPriceRegular;
      fuelCost = gallonsPerYear * fuelPrice;
    }
    // Adjust for inflation ~3% per year
    fuelCost *= Math.pow(1.03, i);
    yearlyFuel.push(fuelCost);
    totalFuel += fuelCost;
  }

  // Maintenance — use category-specific curves
  const maintCurve = maintenanceCosts[category] || maintenanceCosts.midrange;
  let totalMaintenance = 0;
  const yearlyMaintenance: number[] = [];
  for (let i = 0; i < ownershipYears; i++) {
    let maint = maintCurve[i] || maintCurve[maintCurve.length - 1];
    // Adjust for regional labor rates
    const laborAdjustment = regional.laborRatePerHour / 120;
    maint *= laborAdjustment;
    // Adjust for mileage
    const mileageAdj = annualMiles / 12000;
    maint *= (0.6 + 0.4 * mileageAdj);
    yearlyMaintenance.push(maint);
    totalMaintenance += maint;
  }

  // Insurance — improved aging formula
  const ins = insuranceCosts[category] || insuranceCosts.midrange;
  let totalInsurance = 0;
  const yearlyInsurance: number[] = [];
  for (let i = 0; i < ownershipYears; i++) {
    let annualIns = ins.mid * regional.insuranceCostIndex;
    // Research-backed aging: steeper drop after year 3
    const agingFactor = Math.max(0.55, 1 - (i < 4 ? i * 0.025 : 0.075 + (i - 3) * 0.045));
    annualIns *= agingFactor;
    annualIns = Math.max(annualIns, ins.low * 0.8);
    yearlyInsurance.push(annualIns);
    totalInsurance += annualIns;
  }

  // Taxes & Fees
  const salesTax = isNew ? purchasePrice * regional.salesTaxRate : purchasePrice * regional.salesTaxRate * 0.8;
  const totalTaxesFees = salesTax + (regional.registrationFeeAnnual * ownershipYears);
  const yearlyTaxesFees: number[] = [];
  for (let i = 0; i < ownershipYears; i++) {
    let yearTaxes = regional.registrationFeeAnnual;
    if (i === 0) yearTaxes += salesTax;
    yearlyTaxesFees.push(yearTaxes);
  }

  // Financing
  let totalFinancing = 0;
  const yearlyFinancing: number[] = [];
  const interestRate = input.interestRate ?? 0.065;
  const loanTerm = input.loanTerm ?? 60;
  const downPayment = input.downPayment ?? purchasePrice * 0.1;
  const loanAmount = purchasePrice - downPayment;

  if (loanAmount > 0 && interestRate > 0) {
    const monthlyRate = interestRate / 12;
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / (Math.pow(1 + monthlyRate, loanTerm) - 1);
    const totalPayments = monthlyPayment * loanTerm;
    totalFinancing = totalPayments - loanAmount;

    for (let i = 0; i < ownershipYears; i++) {
      const monthsThisYear = Math.min(12, Math.max(0, loanTerm - i * 12));
      if (monthsThisYear > 0) {
        const yearFinancing = (totalFinancing / loanTerm) * monthsThisYear;
        yearlyFinancing.push(yearFinancing);
      } else {
        yearlyFinancing.push(0);
      }
    }
  } else {
    for (let i = 0; i < ownershipYears; i++) yearlyFinancing.push(0);
  }

  // Build yearly breakdown
  const yearlyBreakdown: YearlyBreakdown[] = [];
  let cumulative = 0;
  for (let i = 0; i < ownershipYears; i++) {
    const yearTotal = yearlyDepreciation[i] + yearlyFuel[i] + yearlyMaintenance[i] + yearlyInsurance[i] + yearlyTaxesFees[i] + yearlyFinancing[i];
    cumulative += yearTotal;
    yearlyBreakdown.push({
      year: i + 1,
      depreciation: Math.round(yearlyDepreciation[i]),
      fuel: Math.round(yearlyFuel[i]),
      maintenance: Math.round(yearlyMaintenance[i]),
      insurance: Math.round(yearlyInsurance[i]),
      taxesAndFees: Math.round(yearlyTaxesFees[i]),
      financing: Math.round(yearlyFinancing[i]),
      total: Math.round(yearTotal),
      cumulativeTotal: Math.round(cumulative),
      vehicleValue: Math.round(vehicleValues[i + 1] || 0),
    });
  }

  const totalTCO = totalDepreciation + totalFuel + totalMaintenance + totalInsurance + totalTaxesFees + totalFinancing;
  const totalMiles = annualMiles * ownershipYears;

  // Category average TCO (5-year, 12K mi/yr estimates)
  const categoryAverages: Record<string, number> = {
    economy: 35000,
    midrange: 42000,
    luxury: 68000,
    luxuryplus: 75000,
    luxurysuv: 72000,
    truck: 50000,
    ev: 38000,
    hybrid: 37000,
    sport: 62000,
    subaru: 40000,
    lexus: 55000,
  };

  return {
    vehicleId: vehicle.id,
    vehicle,
    totalTCO: Math.round(totalTCO),
    monthlyEquivalent: Math.round(totalTCO / (ownershipYears * 12)),
    costPerMile: Math.round((totalTCO / totalMiles) * 100) / 100,
    categoryAverage: categoryAverages[category] || 45000,
    breakdown: {
      depreciation: Math.round(totalDepreciation),
      fuel: Math.round(totalFuel),
      maintenance: Math.round(totalMaintenance),
      insurance: Math.round(totalInsurance),
      taxesAndFees: Math.round(totalTaxesFees),
      financing: Math.round(totalFinancing),
    },
    yearlyBreakdown,
    confidence: {
      overall: "high",
      depreciation: "high",
      fuel: "high",
      maintenance: "medium",
      insurance: "medium",
      taxesAndFees: "high",
    },
    regional,
    inputs: input,
  };
}

export function findSimilarByTCO(
  targetTCO: number,
  targetVehicleId: string,
  allVehicles: Vehicle[],
  zipCode: string,
  annualMiles: number,
  ownershipYears: number,
  crossCategory: boolean = true
): TCOResult[] {
  const targetVehicle = allVehicles.find(v => v.id === targetVehicleId);
  const results: TCOResult[] = [];

  for (const vehicle of allVehicles) {
    if (vehicle.id === targetVehicleId) continue;
    if (!crossCategory && targetVehicle && vehicle.bodyStyle !== targetVehicle.bodyStyle) continue;

    const result = calculateTCO({
      vehicle,
      zipCode,
      annualMiles,
      ownershipYears,
      isNew: true,
    });

    const tcoRange = targetTCO * 0.15;
    if (Math.abs(result.totalTCO - targetTCO) <= tcoRange) {
      // Check MSRP range (±30%)
      if (targetVehicle) {
        const msrpRange = targetVehicle.msrp * 0.3;
        if (Math.abs(vehicle.msrp - targetVehicle.msrp) <= msrpRange) {
          results.push(result);
        }
      }
    }
  }

  // Sort by TCO proximity
  results.sort((a, b) => {
    const aDiff = Math.abs(a.totalTCO - targetTCO);
    const bDiff = Math.abs(b.totalTCO - targetTCO);
    return aDiff - bDiff;
  });

  return results.slice(0, 8);
}
