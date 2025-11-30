/**
 * Formats profit values with K/M suffixes
 *
 * Rules:
 * - < $1K: Full dollars (e.g., $45, $999)
 * - $1K - $999K: Thousands with 1 decimal (e.g., $1.2K, $12.4K)
 * - $1M+: Millions with 1 decimal (e.g., $1.0M, $2.3M)
 *
 * Uses truncation (NOT rounding):
 * - $1,234 → $1.2K (truncate .234 to .2)
 * - $2,349,999 → $2.3M (truncate .349 to .3)
 *
 * @param value - Profit amount in dollars
 * @returns Formatted string with $ prefix
 */
export function formatProfit(value: number): string {
  // Handle negative values
  const isNegative = value < 0;
  const absValue = Math.abs(value);

  let formatted: string;

  if (absValue < 1000) {
    // Less than $1K: Full dollars (no decimal)
    formatted = `$${Math.floor(absValue)}`;
  } else if (absValue < 1_000_000) {
    // $1K - $999K: Thousands with 1 decimal (truncate)
    const thousands = Math.floor(absValue / 100) / 10;
    formatted = `$${thousands.toFixed(1)}K`;
  } else {
    // $1M+: Millions with 1 decimal (truncate)
    const millions = Math.floor(absValue / 100_000) / 10;
    formatted = `$${millions.toFixed(1)}M`;
  }

  return isNegative ? `-${formatted}` : formatted;
}
