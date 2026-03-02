"use client";

import LeaseCalculator from "@/components/LeaseCalculator";
import ChatPanel from "@/components/ChatPanel";

export default function LeasePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Lease Advisor</h1>
        <p className="text-neutral mt-1">
          Compare lease vs. buy, track your mileage, and get end-of-lease guidance.
        </p>
      </div>

      <LeaseCalculator />
      <ChatPanel />
    </div>
  );
}
