export interface LeaseTerms {
  monthlyPayment: number;
  downPayment: number;
  leaseTerm: number; // months
  moneyFactor: number;
  residualValuePct: number;
  mileageAllowance: number; // annual
  overagePenaltyPerMile: number;
  dispositionFee: number;
  acquisitionFee: number;
}

export interface PurchaseTerms {
  purchasePrice: number;
  downPayment: number;
  interestRate: number;
  loanTerm: number; // months
  estimatedResaleValue: number; // at end of analysis period
}

export interface LeaseVsBuyResult {
  leaseTotal: number;
  buyTotal: number;
  difference: number; // positive = lease costs more
  recommendation: "lease" | "buy" | "neutral";
  leaseBreakdown: {
    totalPayments: number;
    downPayment: number;
    acquisitionFee: number;
    dispositionFee: number;
    taxesOnPayments: number;
    total: number;
  };
  buyBreakdown: {
    totalPayments: number;
    downPayment: number;
    interestPaid: number;
    resaleValue: number;
    netCost: number;
  };
  reasoning: string;
}

export function calculateLeaseVsBuy(
  leaseTerms: LeaseTerms,
  purchaseTerms: PurchaseTerms,
  salesTaxRate: number
): LeaseVsBuyResult {
  // Lease calculation
  const leaseTotalPayments = leaseTerms.monthlyPayment * leaseTerms.leaseTerm;
  const leaseTaxes = leaseTotalPayments * salesTaxRate;
  const leaseTotal = leaseTotalPayments + leaseTerms.downPayment + leaseTerms.acquisitionFee + leaseTerms.dispositionFee + leaseTaxes;

  // Buy calculation
  const loanAmount = purchaseTerms.purchasePrice - purchaseTerms.downPayment;
  const monthlyRate = purchaseTerms.interestRate / 12;
  let monthlyPayment = 0;
  let totalInterest = 0;

  if (loanAmount > 0 && monthlyRate > 0) {
    monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, purchaseTerms.loanTerm)) / (Math.pow(1 + monthlyRate, purchaseTerms.loanTerm) - 1);
    const totalPayments = monthlyPayment * purchaseTerms.loanTerm;
    totalInterest = totalPayments - loanAmount;
  }

  const buyTotalPayments = monthlyPayment * purchaseTerms.loanTerm;
  const buyNetCost = purchaseTerms.downPayment + buyTotalPayments + (purchaseTerms.purchasePrice * salesTaxRate) - purchaseTerms.estimatedResaleValue;

  const difference = leaseTotal - buyNetCost;

  let recommendation: "lease" | "buy" | "neutral";
  let reasoning: string;

  if (Math.abs(difference) < 500) {
    recommendation = "neutral";
    reasoning = `The total cost difference is minimal ($${Math.abs(Math.round(difference))}). Consider other factors: leasing offers flexibility to switch vehicles every few years, while buying builds equity and has no mileage restrictions.`;
  } else if (difference > 0) {
    recommendation = "buy";
    reasoning = `Buying saves you approximately $${Math.round(difference).toLocaleString()} over the analysis period. You'll build equity in the vehicle and have no mileage restrictions. The resale value of $${purchaseTerms.estimatedResaleValue.toLocaleString()} offsets the higher upfront cost.`;
  } else {
    recommendation = "lease";
    reasoning = `Leasing saves you approximately $${Math.round(Math.abs(difference)).toLocaleString()} over the analysis period. You'll benefit from lower monthly payments and the option to drive a new vehicle at the end of the term. However, you won't build any equity.`;
  }

  return {
    leaseTotal: Math.round(leaseTotal),
    buyTotal: Math.round(buyNetCost),
    difference: Math.round(difference),
    recommendation,
    leaseBreakdown: {
      totalPayments: Math.round(leaseTotalPayments),
      downPayment: leaseTerms.downPayment,
      acquisitionFee: leaseTerms.acquisitionFee,
      dispositionFee: leaseTerms.dispositionFee,
      taxesOnPayments: Math.round(leaseTaxes),
      total: Math.round(leaseTotal),
    },
    buyBreakdown: {
      totalPayments: Math.round(buyTotalPayments),
      downPayment: purchaseTerms.downPayment,
      interestPaid: Math.round(totalInterest),
      resaleValue: purchaseTerms.estimatedResaleValue,
      netCost: Math.round(buyNetCost),
    },
    reasoning,
  };
}

export interface MileageProjection {
  currentMiles: number;
  monthsRemaining: number;
  annualAllowance: number;
  totalAllowance: number;
  projectedFinalMiles: number;
  isOverPace: boolean;
  projectedOverage: number;
  overagePenaltyPerMile: number;
  estimatedPenalty: number;
  recommendation: string;
}

export function calculateMileageImpact(
  currentOdometer: number,
  leaseStartOdometer: number,
  totalLeaseTerm: number, // months
  monthsElapsed: number,
  annualAllowance: number,
  overagePenaltyPerMile: number
): MileageProjection {
  const monthsRemaining = totalLeaseTerm - monthsElapsed;
  const totalAllowance = (annualAllowance / 12) * totalLeaseTerm;
  const milesDriven = currentOdometer - leaseStartOdometer;
  const monthlyPace = milesDriven / monthsElapsed;
  const projectedFinalMiles = milesDriven + (monthlyPace * monthsRemaining);
  const projectedOverage = Math.max(0, projectedFinalMiles - totalAllowance);
  const estimatedPenalty = projectedOverage * overagePenaltyPerMile;
  const isOverPace = projectedFinalMiles > totalAllowance;

  let recommendation: string;
  if (!isOverPace) {
    const underMiles = totalAllowance - projectedFinalMiles;
    recommendation = `You're on track! Projected ${Math.round(underMiles).toLocaleString()} miles under your allowance. No action needed.`;
  } else if (projectedOverage < 1000) {
    recommendation = `You're slightly over pace. Consider reducing daily driving by ${Math.round(projectedOverage / monthsRemaining)} miles/month to stay within your allowance. Estimated penalty if unchanged: $${Math.round(estimatedPenalty).toLocaleString()}.`;
  } else if (projectedOverage < 3000) {
    recommendation = `You're over pace by a moderate amount. Check if your dealer offers additional miles — buying them now is often cheaper than the overage penalty. Current estimated penalty: $${Math.round(estimatedPenalty).toLocaleString()}.`;
  } else {
    recommendation = `You're significantly over pace. Factor the estimated $${Math.round(estimatedPenalty).toLocaleString()} penalty into your end-of-lease decision. It may make the buyout option more attractive since overage penalties don't apply if you purchase the vehicle.`;
  }

  return {
    currentMiles: milesDriven,
    monthsRemaining,
    annualAllowance,
    totalAllowance: Math.round(totalAllowance),
    projectedFinalMiles: Math.round(projectedFinalMiles),
    isOverPace,
    projectedOverage: Math.round(projectedOverage),
    overagePenaltyPerMile,
    estimatedPenalty: Math.round(estimatedPenalty),
    recommendation,
  };
}

export interface EndOfLeaseOption {
  option: string;
  totalCost: number;
  pros: string[];
  cons: string[];
  recommended: boolean;
}

export interface EndOfLeaseAnalysis {
  options: EndOfLeaseOption[];
  recommendation: string;
  buyoutEquity: number; // positive = you have equity
}

export function analyzeEndOfLease(
  buyoutPrice: number,
  currentMarketValue: number,
  monthlyPaymentIfNew: number,
  newLeaseTerm: number,
  dispositionFee: number,
  remainingPayments: number,
  currentMonthlyPayment: number,
  estimatedRepairCosts: number, // wear & tear charges
  mileageOveragePenalty: number
): EndOfLeaseAnalysis {
  const buyoutEquity = currentMarketValue - buyoutPrice;

  // Option 1: Buy out
  const buyoutTotal = buyoutPrice;
  const buyoutOption: EndOfLeaseOption = {
    option: "Buy Out the Lease",
    totalCost: buyoutTotal,
    pros: [
      buyoutEquity > 0 ? `You have $${Math.round(buyoutEquity).toLocaleString()} in equity — buyout is below market value` : "No more monthly payments after purchase",
      "No mileage overage penalties apply",
      "No wear-and-tear charges",
      "You know the vehicle's history",
    ],
    cons: [
      buyoutEquity < 0 ? `Buyout price is $${Math.round(Math.abs(buyoutEquity)).toLocaleString()} above current market value` : "",
      "Vehicle is aging — maintenance costs will increase",
      "No warranty protection (unless extended warranty purchased)",
    ].filter(Boolean),
    recommended: false,
  };

  // Option 2: Return
  const returnTotal = dispositionFee + estimatedRepairCosts + mileageOveragePenalty;
  const returnOption: EndOfLeaseOption = {
    option: "Return & Walk Away",
    totalCost: returnTotal,
    pros: [
      "Clean break — no ongoing commitment",
      "Freedom to choose any vehicle next",
      "No depreciation risk",
    ],
    cons: [
      returnTotal > 0 ? `End-of-lease charges total $${Math.round(returnTotal).toLocaleString()}` : "",
      "No equity retained",
      "Need to find new transportation immediately",
    ].filter(Boolean),
    recommended: false,
  };

  // Option 3: New lease
  const newLeaseTotal = (monthlyPaymentIfNew * newLeaseTerm) + dispositionFee;
  const newLeaseOption: EndOfLeaseOption = {
    option: "New Lease / New Vehicle",
    totalCost: newLeaseTotal,
    pros: [
      "Latest safety features and technology",
      "Full warranty coverage",
      "Predictable monthly costs",
      dispositionFee === 0 ? "Some dealers waive disposition fee for loyalty" : "",
    ].filter(Boolean),
    cons: [
      `${newLeaseTerm}-month commitment at $${Math.round(monthlyPaymentIfNew)}/month`,
      "Continued mileage restrictions",
      "Never build equity",
    ],
    recommended: false,
  };

  // Determine recommendation
  const options = [buyoutOption, returnOption, newLeaseOption];

  if (buyoutEquity > 2000) {
    buyoutOption.recommended = true;
  } else if (returnTotal < 500 && newLeaseTotal > buyoutPrice * 0.5) {
    returnOption.recommended = true;
  } else {
    // Find lowest cost option
    const sorted = [...options].sort((a, b) => a.totalCost - b.totalCost);
    sorted[0].recommended = true;
  }

  const recommended = options.find(o => o.recommended)!;
  const recommendation = `Based on your numbers, we recommend: **${recommended.option}**. ${
    recommended === buyoutOption
      ? `With $${Math.round(buyoutEquity).toLocaleString()} in equity, the buyout represents good value compared to market price.`
      : recommended === returnOption
        ? `With minimal end-of-lease charges ($${Math.round(returnTotal).toLocaleString()}), returning gives you maximum flexibility.`
        : `A new lease provides predictable costs and the latest vehicle features.`
  }`;

  return {
    options,
    recommendation,
    buyoutEquity: Math.round(buyoutEquity),
  };
}
