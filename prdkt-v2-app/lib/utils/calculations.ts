/**
 * Calculation utilities for PRDKT prediction markets
 *
 * IMPORTANT: All calculations use prediction terminology (NOT betting)
 */

const PLATFORM_FEE = 0.02; // 2% platform fee

/**
 * Calculate potential profit for a prediction
 *
 * @param stake - Amount to stake on prediction
 * @param percent - Market percentage for the position (YES or NO)
 * @returns Profit after platform fee
 *
 * Formula: (stake / (percent / 100)) - stake) * (1 - PLATFORM_FEE)
 */
export function calculateProfit(stake: number, percent: number): number {
  if (stake <= 0 || percent <= 0 || percent >= 100) {
    return 0;
  }

  const rawProfit = (stake / (percent / 100)) - stake;
  const profitAfterFee = rawProfit * (1 - PLATFORM_FEE);

  return profitAfterFee;
}

/**
 * Calculate multiplier for a given percentage
 *
 * @param percent - Market percentage
 * @returns Multiplier (e.g., 2.5x for 40%)
 */
export function calculateMultiplier(percent: number): number {
  if (percent <= 0 || percent >= 100) {
    return 0;
  }

  return 100 / percent;
}

/**
 * Calculate potential return (stake + profit)
 *
 * @param stake - Amount to stake
 * @param percent - Market percentage for the position
 * @returns Total potential return
 */
export function calculateReturn(stake: number, percent: number): number {
  const profit = calculateProfit(stake, percent);
  return stake + profit;
}

/**
 * Calculate accuracy percentage
 *
 * @param correct - Number of correct predictions
 * @param total - Total number of predictions
 * @returns Accuracy percentage (0-100)
 */
export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) {
    return 0;
  }

  return (correct / total) * 100;
}

/**
 * Calculate percentile ranking
 *
 * @param userRank - User's rank position (1-based)
 * @param totalUsers - Total number of users
 * @returns Percentile (0-100, where 100 is top 1%)
 */
export function calculatePercentile(userRank: number, totalUsers: number): number {
  if (totalUsers === 0 || userRank < 1 || userRank > totalUsers) {
    return 0;
  }

  const percentile = ((totalUsers - userRank + 1) / totalUsers) * 100;
  return Math.round(percentile);
}

/**
 * Calculate platform fee for a given profit
 *
 * @param profit - Raw profit before fee
 * @returns Platform fee amount
 */
export function calculatePlatformFee(profit: number): number {
  return profit * PLATFORM_FEE;
}

/**
 * Format number with abbreviations (K, M, B)
 *
 * @param num - Number to format
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted string
 */
export function formatNumber(num: number, decimals: number = 1): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(decimals)}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(decimals)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(decimals)}K`;
  }
  return num.toString();
}

/**
 * Format currency value
 *
 * @param amount - Amount to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, decimals: number = 2): string {
  return `$${amount.toFixed(decimals)}`;
}

/**
 * Format percentage value
 *
 * @param value - Value to format (0-100)
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number, decimals: number = 0): string {
  return `${value.toFixed(decimals)}%`;
}
