"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import InfoTooltip from "./InfoTooltip";
import {
  calculateLeaseVsBuy,
  calculateMileageImpact,
  analyzeEndOfLease,
  LeaseVsBuyResult,
  MileageProjection,
  EndOfLeaseAnalysis,
} from "@/lib/lease-calculator";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Calculator,
  ArrowLeftRight,
  Gauge,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";

type Tab = "compare" | "endOfLease" | "mileage";

function InputField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  tooltip,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  tooltip?: string;
}) {
  const [localValue, setLocalValue] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  // Sync from parent when not focused
  if (!isFocused && String(value) !== localValue) {
    setLocalValue(String(value));
  }

  return (
    <div>
      <label className="text-sm font-medium text-neutral mb-1.5 flex items-center gap-1">
        {label}
        {tooltip && <InfoTooltip content={tooltip} />}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral text-sm">{prefix}</span>
        )}
        <input
          type="text"
          inputMode="decimal"
          value={isFocused ? localValue : value}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "" || /^-?\d*\.?\d*$/.test(raw)) {
              setLocalValue(raw);
              const num = Number(raw);
              if (raw !== "" && raw !== "-" && raw !== "." && !isNaN(num)) {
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
          className={`w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary ${prefix ? "pl-8" : ""} ${suffix ? "pr-12" : ""}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral text-sm">{suffix}</span>
        )}
      </div>
    </div>
  );
}

export default function LeaseCalculator() {
  const [activeTab, setActiveTab] = useState<Tab>("compare");
  const [result, setResult] = useState<LeaseVsBuyResult | null>(null);
  const [mileageResult, setMileageResult] = useState<MileageProjection | null>(null);
  const [endOfLeaseResult, setEndOfLeaseResult] = useState<EndOfLeaseAnalysis | null>(null);

  // Lease vs Buy inputs
  const [leasePayment, setLeasePayment] = useState(450);
  const [leaseDown, setLeaseDown] = useState(2000);
  const [leaseTerm, setLeaseTerm] = useState(36);
  const [moneyFactor, setMoneyFactor] = useState(0.00125);
  const [residualPct, setResidualPct] = useState(55);
  const [mileageAllowance, setMileageAllowance] = useState(12000);
  const [overagePenalty, setOveragePenalty] = useState(0.25);
  const [dispositionFee, setDispositionFee] = useState(395);
  const [acquisitionFee, setAcquisitionFee] = useState(695);

  const [purchasePrice, setPurchasePrice] = useState(35000);
  const [buyDown, setBuyDown] = useState(5000);
  const [interestRate, setInterestRate] = useState(6.5);
  const [loanTerm, setLoanTerm] = useState(60);
  const [resaleValue, setResaleValue] = useState(18000);
  const [salesTaxRate, setSalesTaxRate] = useState(6.5);

  // Mileage tracker inputs
  const [currentOdometer, setCurrentOdometer] = useState(28000);
  const [leaseStartOdometer, setLeaseStartOdometer] = useState(0);
  const [totalLeaseTermM, setTotalLeaseTermM] = useState(36);
  const [monthsElapsed, setMonthsElapsed] = useState(24);
  const [annualAllowanceM, setAnnualAllowanceM] = useState(12000);
  const [overagePenaltyM, setOveragePenaltyM] = useState(0.25);

  // End of lease inputs
  const [buyoutPrice, setBuyoutPrice] = useState(22000);
  const [marketValue, setMarketValue] = useState(24000);
  const [newLeasePayment, setNewLeasePayment] = useState(500);
  const [newLeaseTerm, setNewLeaseTerm] = useState(36);
  const [dispFee, setDispFee] = useState(395);
  const [remainingPmts, setRemainingPmts] = useState(3);
  const [currentPmt, setCurrentPmt] = useState(450);
  const [repairCosts, setRepairCosts] = useState(500);
  const [mileagePenalty, setMileagePenalty] = useState(0);

  const handleLeaseVsBuy = () => {
    const res = calculateLeaseVsBuy(
      {
        monthlyPayment: leasePayment,
        downPayment: leaseDown,
        leaseTerm,
        moneyFactor,
        residualValuePct: residualPct / 100,
        mileageAllowance,
        overagePenaltyPerMile: overagePenalty,
        dispositionFee,
        acquisitionFee,
      },
      {
        purchasePrice,
        downPayment: buyDown,
        interestRate: interestRate / 100,
        loanTerm,
        estimatedResaleValue: resaleValue,
      },
      salesTaxRate / 100
    );
    setResult(res);
  };

  const handleMileage = () => {
    const res = calculateMileageImpact(
      currentOdometer,
      leaseStartOdometer,
      totalLeaseTermM,
      monthsElapsed,
      annualAllowanceM,
      overagePenaltyM
    );
    setMileageResult(res);
  };

  const handleEndOfLease = () => {
    const res = analyzeEndOfLease(
      buyoutPrice,
      marketValue,
      newLeasePayment,
      newLeaseTerm,
      dispFee,
      remainingPmts,
      currentPmt,
      repairCosts,
      mileagePenalty
    );
    setEndOfLeaseResult(res);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl overflow-x-auto">
        {[
          { id: "compare" as Tab, label: "Lease vs. Buy", icon: ArrowLeftRight },
          { id: "endOfLease" as Tab, label: "End-of-Lease Advisor", icon: Clock },
          { id: "mileage" as Tab, label: "Mileage Tracker", icon: Gauge },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-surface text-foreground shadow-sm"
                : "text-neutral hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lease vs Buy */}
      {activeTab === "compare" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Lease Terms */}
            <div className="bg-surface border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 text-sm font-bold">L</span>
                </div>
                Lease Terms
              </h3>
              <div className="space-y-4">
                <InputField label="Monthly Payment" value={leasePayment} onChange={setLeasePayment} prefix="$" tooltip="Your monthly lease payment before tax. Found on your lease agreement or dealer quote." />
                <InputField label="Down Payment" value={leaseDown} onChange={setLeaseDown} prefix="$" tooltip="Also called 'capitalized cost reduction.' The upfront cash you pay to lower monthly payments. Some advisors recommend putting $0 down on a lease." />
                <InputField label="Lease Term" value={leaseTerm} onChange={setLeaseTerm} suffix="months" tooltip="The length of the lease contract, typically 24, 36, or 39 months. Shorter terms mean higher payments but less depreciation risk." />
                <InputField label="Money Factor" value={moneyFactor} onChange={setMoneyFactor} step={0.00001} tooltip="The lease equivalent of an interest rate. Multiply by 2,400 to get the approximate APR. For example, 0.00125 = 3.0% APR. Lower is better." />
                <InputField label="Residual Value" value={residualPct} onChange={setResidualPct} suffix="%" tooltip="The predicted value of the vehicle at lease end, expressed as a percentage of MSRP. Higher residual = lower monthly payments. This is set by the leasing company, not negotiable." />
                <InputField label="Annual Mileage Allowance" value={mileageAllowance} onChange={setMileageAllowance} suffix="mi" tooltip="The maximum miles you can drive per year without penalty. Common allowances: 10,000, 12,000, or 15,000. Exceeding this results in per-mile charges at lease end." />
                <InputField label="Acquisition Fee" value={acquisitionFee} onChange={setAcquisitionFee} prefix="$" tooltip="A one-time fee charged by the leasing company to set up the lease. Typically $595-$995. Usually rolled into the lease, sometimes negotiable." />
                <InputField label="Disposition Fee" value={dispositionFee} onChange={setDispositionFee} prefix="$" tooltip="A fee charged when you return the vehicle at lease end. Typically $300-$500. Often waived if you lease another vehicle from the same brand." />
              </div>
            </div>

            {/* Purchase Terms */}
            <div className="bg-surface border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 text-sm font-bold">B</span>
                </div>
                Purchase Terms
              </h3>
              <div className="space-y-4">
                <InputField label="Purchase Price" value={purchasePrice} onChange={setPurchasePrice} prefix="$" tooltip="The negotiated price of the vehicle, before tax and fees. This is the out-the-door price you'd pay at the dealer." />
                <InputField label="Down Payment" value={buyDown} onChange={setBuyDown} prefix="$" tooltip="The cash you put down at purchase. A larger down payment reduces your loan amount and total interest paid. Typical range: 10-20% of purchase price." />
                <InputField label="Interest Rate (APR)" value={interestRate} onChange={setInterestRate} suffix="%" step={0.1} tooltip="Annual Percentage Rate on your auto loan. Rates depend on credit score, loan term, and lender. Current average for new cars: ~6-7% (2025). Check your bank or credit union for pre-approval rates." />
                <InputField label="Loan Term" value={loanTerm} onChange={setLoanTerm} suffix="months" tooltip="The length of your auto loan. Common terms: 36, 48, 60, or 72 months. Longer terms mean lower monthly payments but more total interest paid." />
                <InputField label={`Estimated Resale Value (at ${leaseTerm} months)`} value={resaleValue} onChange={setResaleValue} prefix="$" tooltip="What you could sell the vehicle for at the end of the analysis period. This is critical — buying builds equity while leasing doesn't. Check KBB or Edmunds for estimates." />
                <InputField label="Sales Tax Rate" value={salesTaxRate} onChange={setSalesTaxRate} suffix="%" step={0.1} tooltip="Your state/local sales tax rate. When leasing, tax is applied to monthly payments. When buying, tax is applied to the full purchase price upfront." />
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={handleLeaseVsBuy}
              className="px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors inline-flex items-center gap-2"
            >
              <Calculator className="w-5 h-5" />
              Compare Lease vs. Buy
            </button>
          </div>

          {result && (
            <div className="space-y-6 animate-fade-in">
              {/* Recommendation */}
              <div className={`p-6 rounded-2xl border-2 ${
                result.recommendation === "buy"
                  ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                  : result.recommendation === "lease"
                    ? "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800"
                    : "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800"
              }`}>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className={`w-6 h-6 shrink-0 mt-0.5 ${
                    result.recommendation === "buy" ? "text-green-600" : result.recommendation === "lease" ? "text-blue-600" : "text-yellow-600"
                  }`} />
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-1">
                      {result.recommendation === "buy" ? "Buying is the better deal" : result.recommendation === "lease" ? "Leasing is the better deal" : "It's essentially a toss-up"}
                    </h3>
                    <p className="text-sm text-neutral">{result.reasoning}</p>
                  </div>
                </div>
              </div>

              {/* Comparison Chart */}
              <div className="bg-surface border border-border rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Cost Comparison</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        {
                          name: "Lease",
                          "Total Cost": result.leaseTotal,
                        },
                        {
                          name: "Buy",
                          "Total Cost": result.buyTotal,
                        },
                      ]}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis
                        type="number"
                        tick={{ fill: "var(--neutral)", fontSize: 12 }}
                        tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                      />
                      <YAxis type="category" dataKey="name" tick={{ fill: "var(--neutral)", fontSize: 14 }} width={60} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          color: "var(--foreground)",
                        }}
                        formatter={(value) => typeof value === "number" ? formatCurrency(value) : value}
                      />
                      <Bar dataKey="Total Cost" fill="var(--primary)" radius={[0, 8, 8, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface border border-border rounded-2xl p-6">
                  <h4 className="font-semibold text-foreground mb-4">Lease Breakdown</h4>
                  <div className="space-y-3">
                    {Object.entries(result.leaseBreakdown).map(([key, value]) => {
                      const leaseTooltips: Record<string, string> = {
                        totalPayments: "The sum of all monthly lease payments over the full lease term. This is cash out the door each month.",
                        downPayment: "Your upfront cash payment that reduces the capitalized cost. Unlike buying, lease down payments don't build equity.",
                        acquisitionFee: "A one-time bank fee for originating the lease. Usually $595-$995, often rolled into the lease payments.",
                        dispositionFee: "Charged when you return the vehicle. Typically $300-$500. May be waived if you lease again from the same brand.",
                        taxesOnPayments: "Sales tax applied to your monthly payments. In most states, you only pay tax on the lease payments, not the full vehicle price — a lease advantage.",
                        total: "The complete cost of leasing including all payments, fees, and taxes. Compare this to the buy net cost below.",
                      };
                      return (
                        <div key={key} className="flex justify-between items-center text-sm">
                          <span className="text-neutral capitalize flex items-center gap-1">
                            {key.replace(/([A-Z])/g, " $1").trim()}
                            {leaseTooltips[key] && <InfoTooltip content={leaseTooltips[key]} />}
                          </span>
                          <span className={`font-medium ${key === "total" ? "text-lg font-bold text-foreground" : "text-foreground"}`}>
                            {formatCurrency(value)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-surface border border-border rounded-2xl p-6">
                  <h4 className="font-semibold text-foreground mb-4">Buy Breakdown</h4>
                  <div className="space-y-3">
                    {Object.entries(result.buyBreakdown).map(([key, value]) => {
                      const buyTooltips: Record<string, string> = {
                        totalPayments: "The sum of all monthly loan payments, including principal and interest, over the full loan term.",
                        downPayment: "Your upfront cash payment that reduces the loan amount. Unlike leasing, this builds equity in the vehicle from day one.",
                        interestPaid: "Total interest charged over the life of the loan. A higher credit score or shorter term can significantly reduce this.",
                        resaleValue: "The estimated amount you could sell the vehicle for at the end of the ownership period. This is subtracted from your costs — it's the equity you've built.",
                        netCost: "Your true out-of-pocket cost: total payments + down payment - resale value. This is the apples-to-apples number to compare against the lease total.",
                      };
                      return (
                        <div key={key} className="flex justify-between items-center text-sm">
                          <span className="text-neutral capitalize flex items-center gap-1">
                            {key.replace(/([A-Z])/g, " $1").trim()}
                            {buyTooltips[key] && <InfoTooltip content={buyTooltips[key]} />}
                          </span>
                          <span className={`font-medium ${key === "netCost" ? "text-lg font-bold text-foreground" : key === "resaleValue" ? "text-success" : "text-foreground"}`}>
                            {key === "resaleValue" ? `-${formatCurrency(value)}` : formatCurrency(value)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* End of Lease */}
      {activeTab === "endOfLease" && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">End-of-Lease Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InputField label="Buyout Price" value={buyoutPrice} onChange={setBuyoutPrice} prefix="$" tooltip="The price stated in your lease contract to purchase the vehicle at lease end. This is the residual value set when you signed — it doesn't change regardless of market conditions." />
              <InputField label="Current Market Value" value={marketValue} onChange={setMarketValue} prefix="$" tooltip="What the vehicle is worth today on the open market. Check KBB, Edmunds, or Carvana for estimates. If market value > buyout price, you have equity." />
              <InputField label="New Lease Monthly Payment" value={newLeasePayment} onChange={setNewLeasePayment} prefix="$" tooltip="The estimated monthly payment if you lease a new vehicle. Get quotes from dealers or use online lease calculators for current offers." />
              <InputField label="New Lease Term" value={newLeaseTerm} onChange={setNewLeaseTerm} suffix="months" tooltip="How long the new lease would be. This is used to calculate the total cost of the 'new lease' option for comparison." />
              <InputField label="Disposition Fee" value={dispFee} onChange={setDispFee} prefix="$" tooltip="Fee charged by the leasing company when you return the vehicle. Check your lease contract. Often waived if you lease another vehicle from the same brand." />
              <InputField label="Estimated Repair Charges" value={repairCosts} onChange={setRepairCosts} prefix="$" tooltip="Expected wear-and-tear charges at lease return. This includes dents, scratches, tire wear, and interior damage beyond 'normal wear.' Get a pre-inspection to know in advance." />
              <InputField label="Mileage Overage Penalty" value={mileagePenalty} onChange={setMileagePenalty} prefix="$" tooltip="Total penalty for exceeding your mileage allowance. Calculated as: (miles over limit) x (per-mile penalty rate). This penalty does NOT apply if you buy the vehicle." />
              <InputField label="Remaining Payments" value={remainingPmts} onChange={setRemainingPmts} tooltip="How many monthly payments are left on your current lease. This helps calculate sunk costs already committed." />
              <InputField label="Current Monthly Payment" value={currentPmt} onChange={setCurrentPmt} prefix="$" tooltip="Your current monthly lease payment. Used to calculate remaining obligation and compare against new vehicle options." />
            </div>
            <div className="mt-6 text-center">
              <button
                onClick={handleEndOfLease}
                className="px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors inline-flex items-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Analyze Options
              </button>
            </div>
          </div>

          {endOfLeaseResult && (
            <div className="space-y-4 animate-fade-in">
              {/* Recommendation */}
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
                <h3 className="font-semibold text-foreground mb-2">Recommendation</h3>
                <p className="text-sm text-neutral">{endOfLeaseResult.recommendation}</p>
                {endOfLeaseResult.buyoutEquity !== 0 && (
                  <p className={`text-sm font-medium mt-2 flex items-center gap-1 ${endOfLeaseResult.buyoutEquity > 0 ? "text-success" : "text-warning"}`}>
                    {endOfLeaseResult.buyoutEquity > 0
                      ? `You have ${formatCurrency(endOfLeaseResult.buyoutEquity)} in equity`
                      : `You're ${formatCurrency(Math.abs(endOfLeaseResult.buyoutEquity))} underwater`}
                    <InfoTooltip content={endOfLeaseResult.buyoutEquity > 0 ? "Equity means the vehicle is worth more than the buyout price. You could buy it and immediately sell it for a profit, or keep it knowing you got a good deal." : "Underwater means the buyout price exceeds the vehicle's current market value. You'd be overpaying relative to what you could buy the same car for on the open market."} />
                  </p>
                )}
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {endOfLeaseResult.options.map((opt) => (
                  <div
                    key={opt.option}
                    className={`bg-surface border-2 rounded-2xl p-5 ${
                      opt.recommended ? "border-primary" : "border-border"
                    }`}
                  >
                    {opt.recommended && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full mb-3">
                        <CheckCircle2 className="w-3 h-3" /> Recommended
                      </span>
                    )}
                    <h4 className="font-semibold text-foreground mb-1">{opt.option}</h4>
                    <p className="text-2xl font-bold text-foreground mb-4">{formatCurrency(opt.totalCost)}</p>
                    <div className="space-y-2">
                      {opt.pros.map((p, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                          <span className="text-neutral">{p}</span>
                        </div>
                      ))}
                      {opt.cons.map((c, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
                          <span className="text-neutral">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mileage Tracker */}
      {activeTab === "mileage" && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Mileage Impact Analysis</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InputField label="Current Odometer" value={currentOdometer} onChange={setCurrentOdometer} suffix="mi" tooltip="Your vehicle's current odometer reading. Check your dashboard or last service receipt." />
              <InputField label="Odometer at Lease Start" value={leaseStartOdometer} onChange={setLeaseStartOdometer} suffix="mi" tooltip="The odometer reading when you took delivery. Found on your lease agreement. Usually 0-50 miles for new vehicles." />
              <InputField label="Total Lease Term" value={totalLeaseTermM} onChange={setTotalLeaseTermM} suffix="months" tooltip="The full length of your lease contract in months. Common terms: 24, 36, or 39 months." />
              <InputField label="Months Elapsed" value={monthsElapsed} onChange={setMonthsElapsed} tooltip="How many months you've been in the lease so far. This is used to calculate your current driving pace and project your final mileage." />
              <InputField label="Annual Mileage Allowance" value={annualAllowanceM} onChange={setAnnualAllowanceM} suffix="mi" tooltip="Your contracted annual mileage limit. Found on your lease agreement. Common allowances: 10,000, 12,000, or 15,000 miles/year." />
              <InputField label="Overage Penalty Per Mile" value={overagePenaltyM} onChange={setOveragePenaltyM} prefix="$" step={0.01} tooltip="The per-mile charge for exceeding your allowance, stated in your lease contract. Typically $0.15-$0.30/mile. Luxury brands often charge $0.25+/mile." />
            </div>
            <div className="mt-6 text-center">
              <button
                onClick={handleMileage}
                className="px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors inline-flex items-center gap-2"
              >
                <Gauge className="w-5 h-5" />
                Analyze Mileage
              </button>
            </div>
          </div>

          {mileageResult && (
            <div className="animate-fade-in space-y-4">
              <div className={`p-6 rounded-2xl border-2 ${
                mileageResult.isOverPace
                  ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                  : "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
              }`}>
                <div className="flex items-start gap-3">
                  {mileageResult.isOverPace ? (
                    <AlertTriangle className="w-6 h-6 text-warning shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-1">
                      {mileageResult.isOverPace ? "Over Pace" : "On Track"}
                    </h3>
                    <p className="text-sm text-neutral">{mileageResult.recommendation}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-surface border border-border rounded-xl p-4">
                  <p className="text-sm text-neutral flex items-center gap-1">
                    Miles Driven
                    <InfoTooltip content="Total miles driven since lease start, calculated from your current and starting odometer readings." />
                  </p>
                  <p className="text-xl font-bold text-foreground">{mileageResult.currentMiles.toLocaleString()}</p>
                </div>
                <div className="bg-surface border border-border rounded-xl p-4">
                  <p className="text-sm text-neutral flex items-center gap-1">
                    Total Allowance
                    <InfoTooltip content="Your total mileage allowance for the entire lease term. Calculated as (annual allowance / 12) x lease term in months." />
                  </p>
                  <p className="text-xl font-bold text-foreground">{mileageResult.totalAllowance.toLocaleString()}</p>
                </div>
                <div className="bg-surface border border-border rounded-xl p-4">
                  <p className="text-sm text-neutral flex items-center gap-1">
                    Projected Final
                    <InfoTooltip content="Where you'll end up at lease return if you continue driving at your current pace. Based on your average monthly miles so far." />
                  </p>
                  <p className={`text-xl font-bold ${mileageResult.isOverPace ? "text-warning" : "text-success"}`}>
                    {mileageResult.projectedFinalMiles.toLocaleString()}
                  </p>
                </div>
                <div className="bg-surface border border-border rounded-xl p-4">
                  <p className="text-sm text-neutral flex items-center gap-1">
                    Est. Penalty
                    <InfoTooltip content="The projected overage charge at lease end if you continue at your current pace. Calculated as: (projected miles over limit) x (per-mile penalty). This fee does NOT apply if you choose to buy the vehicle." />
                  </p>
                  <p className={`text-xl font-bold ${mileageResult.estimatedPenalty > 0 ? "text-warning" : "text-success"}`}>
                    {formatCurrency(mileageResult.estimatedPenalty)}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="bg-surface border border-border rounded-xl p-4">
                <div className="flex justify-between text-sm text-neutral mb-2">
                  <span>Mileage Progress</span>
                  <span>{Math.round((mileageResult.currentMiles / mileageResult.totalAllowance) * 100)}% of allowance used</span>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      mileageResult.isOverPace ? "bg-red-500" : "bg-green-500"
                    }`}
                    style={{ width: `${Math.min(100, (mileageResult.currentMiles / mileageResult.totalAllowance) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-neutral mt-1">
                  <span>0 mi</span>
                  <span>{mileageResult.totalAllowance.toLocaleString()} mi</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
