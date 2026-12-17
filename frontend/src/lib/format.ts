export function formatCurrency(value: number | null) {
  if (value === null) return "—";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercentage(value: number | null) {
  if (value === null) return "—";

  return `${value.toFixed(2)}%`;
}

export function formatNumber(value: number | null) {
  if (value === null) return "—";

  return value.toLocaleString("en-US");
}

export function formatLatency(value: number | null) {
  if (value === null) return "—";

  return `${value.toFixed(2)} ms`;
}