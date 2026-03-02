export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyDetailed(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-US").format(num);
}

export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getConfidenceColor(confidence: "high" | "medium" | "low"): string {
  switch (confidence) {
    case "high": return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30";
    case "medium": return "text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/30";
    case "low": return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30";
  }
}

export function getConfidenceLabel(confidence: "high" | "medium" | "low"): string {
  switch (confidence) {
    case "high": return "High Confidence";
    case "medium": return "Medium Confidence";
    case "low": return "Low Confidence";
  }
}
