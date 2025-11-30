/**
 * Odds Calculation Utilities for Share-Based Prediction Markets
 *
 * Market Mechanics:
 * - Share price = implied probability (e.g., 63.9¢ = 63.9% chance)
 * - Winners receive $1.00 per share when market resolves
 * - Net profit = $1.00 - share price paid
 */

/**
 * Calculate share price from market percentage
 * @param percent - Market percentage (0-100)
 * @returns Share price in dollars (0-1)
 * @example calculateSharePrice(63.9) // 0.639
 */
export function calculateSharePrice(percent: number): number {
  return percent / 100;
}

/**
 * Calculate decimal odds from share price
 * Decimal odds show total return including stake
 * @param sharePrice - Share price in dollars
 * @returns Decimal odds (total return multiplier)
 * @example calculateDecimalOdds(0.639) // 1.56
 */
export function calculateDecimalOdds(sharePrice: number): number {
  return 1 / sharePrice;
}

/**
 * Calculate number of shares purchased with stake
 * @param stake - Amount staked in dollars
 * @param sharePrice - Share price in dollars
 * @returns Number of shares
 * @example calculateShares(100, 0.639) // 156.47
 */
export function calculateShares(stake: number, sharePrice: number): number {
  return stake / sharePrice;
}

/**
 * Calculate total payout if prediction wins
 * Winners receive $1.00 per share regardless of purchase price
 * @param shares - Number of shares owned
 * @returns Total payout in dollars (includes original stake)
 * @example calculatePayout(156.47) // 156.47
 */
export function calculatePayout(shares: number): number {
  return shares * 1.00;
}

/**
 * Calculate net profit from winning prediction
 * @param payout - Total payout
 * @param stake - Original stake
 * @returns Net profit in dollars
 * @example calculateProfit(156.47, 100) // 56.47
 */
export function calculateProfit(payout: number, stake: number): number {
  return payout - stake;
}

/**
 * Format currency for display
 * @param amount - Dollar amount
 * @param decimals - Number of decimal places (default 2)
 * @returns Formatted string
 * @example formatCurrency(56.47) // "56.47"
 */
export function formatCurrency(amount: number, decimals: number = 2): string {
  return amount.toFixed(decimals);
}

/**
 * Format share price as cents
 * @param sharePrice - Share price in dollars
 * @returns Formatted string with ¢ symbol (e.g., "63.9¢")
 * @example formatSharePrice(0.639) // "63.9¢"
 */
export function formatSharePrice(sharePrice: number): string {
  const cents = sharePrice * 100;
  return `${Math.round(cents)}¢`;
}

/**
 * Format decimal odds
 * @param decimalOdds - Decimal odds value
 * @returns Formatted string with x suffix (e.g., "1.56x")
 * @example formatDecimalOdds(1.56) // "1.56x"
 */
export function formatDecimalOdds(decimalOdds: number): string {
  return `${decimalOdds.toFixed(2)}x`;
}

/**
 * Calculate all prediction values for a given stake and market percentage
 * Convenience function that returns all calculated values
 * @param stake - Amount to stake in dollars
 * @param marketPercent - Market percentage (0-100)
 * @returns Object with all calculated values
 */
export function calculatePredictionValues(stake: number, marketPercent: number) {
  const sharePrice = calculateSharePrice(marketPercent);
  const decimalOdds = calculateDecimalOdds(sharePrice);
  const shares = calculateShares(stake, sharePrice);
  const payout = calculatePayout(shares);
  const profit = calculateProfit(payout, stake);

  return {
    sharePrice,
    decimalOdds,
    shares,
    payout,
    profit,
    // Formatted values for display
    sharePriceDisplay: formatSharePrice(sharePrice),
    decimalOddsDisplay: formatDecimalOdds(decimalOdds),
    payoutDisplay: formatCurrency(payout),
    profitDisplay: formatCurrency(profit),
  };
}
