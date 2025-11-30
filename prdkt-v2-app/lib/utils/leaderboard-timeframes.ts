/**
 * Leaderboard Timeframe Utilities
 *
 * Calculates leaderboard stats for different timeframes (today, week, all-time)
 * based on prediction settlement dates.
 */

import type { Prediction, LeaderboardUser } from '@/lib/types/models';

export type TimeframeType = 'today' | 'week' | 'all-time';

interface TimeframeStats {
  wins: number;
  totalPredictions: number;
  accuracy: number;
  profit: number;
}

/**
 * Calculate the start date for a given timeframe
 *
 * DEMO MODE: Uses fixed dates for consistent mock data display
 * - "Today": November 17, 2025
 * - "This Week": November 11-17, 2025 (7 days)
 */
export function getTimeframeStartDate(timeframe: TimeframeType): Date {
  // DEMO MODE: Use fixed date (Nov 17, 2025) instead of actual current date
  // This ensures mock data predictions always show in "Today" and "This Week" tabs
  const demoToday = new Date(2025, 10, 17, 0, 0, 0); // Nov 17, 2025 (month is 0-indexed)

  switch (timeframe) {
    case 'today':
      return demoToday;
    case 'week':
      // Last 7 days (Nov 11-17, 2025)
      const weekAgo = new Date(demoToday);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return weekAgo;
    case 'all-time':
      // Beginning of time (far past date)
      return new Date(2020, 0, 1);
    default:
      return demoToday;
  }
}

/**
 * Calculate stats for a user within a specific timeframe
 */
export function calculateTimeframeStats(
  predictions: Prediction[],
  timeframe: TimeframeType
): TimeframeStats {
  const startDate = getTimeframeStartDate(timeframe);

  // Filter predictions that settled within the timeframe
  const timeframePredictions = predictions.filter(pred => {
    if (!pred.settledAt || !pred.settled) return false;
    const settledDate = pred.settledAt instanceof Date ? pred.settledAt : new Date(pred.settledAt);
    return settledDate >= startDate;
  });

  const wins = timeframePredictions.filter(p => (p.profit || 0) > 0).length;
  const totalPredictions = timeframePredictions.length;
  const accuracy = totalPredictions > 0 ? Math.round((wins / totalPredictions) * 100) : 0;
  const profit = timeframePredictions.reduce((sum, p) => sum + (p.profit || 0), 0);

  return {
    wins,
    totalPredictions,
    accuracy,
    profit: Math.round(profit * 100) / 100, // Round to 2 decimals
  };
}

/**
 * Generate leaderboard data for all users for a specific timeframe
 */
export function generateTimeframeLeaderboard(
  allPredictions: Prediction[],
  userIds: string[],
  timeframe: TimeframeType
): LeaderboardUser[] {
  const leaderboardEntries: LeaderboardUser[] = [];

  userIds.forEach(userId => {
    const userPredictions = allPredictions.filter(p => p.userId === userId);
    const stats = calculateTimeframeStats(userPredictions, timeframe);

    // Only include users who have predictions in this timeframe
    if (stats.totalPredictions > 0) {
      leaderboardEntries.push({
        id: userId,
        username: userId, // Will be replaced with actual username from user data
        wins: stats.wins,
        accuracy: stats.accuracy,
        percentile: 0, // Will be calculated after sorting
        todayProfit: 0, // Placeholder
        weekProfit: 0, // Placeholder
        allTimeProfit: stats.profit,
      });
    }
  });

  // Sort by profit (descending)
  leaderboardEntries.sort((a, b) => b.allTimeProfit - a.allTimeProfit);

  // Calculate percentiles
  leaderboardEntries.forEach((entry, index) => {
    entry.percentile = index + 1;
  });

  return leaderboardEntries;
}

/**
 * Update existing leaderboard user with timeframe-specific stats
 */
export function updateLeaderboardWithTimeframe(
  baseUser: LeaderboardUser,
  predictions: Prediction[],
  timeframe: TimeframeType
): LeaderboardUser {
  const userPredictions = predictions.filter(p => p.userId === baseUser.id);
  const stats = calculateTimeframeStats(userPredictions, timeframe);

  return {
    ...baseUser,
    wins: stats.wins,
    accuracy: stats.accuracy,
    // Keep percentile from base (will be recalculated when sorting entire board)
    todayProfit: timeframe === 'today' ? stats.profit : baseUser.todayProfit,
    weekProfit: timeframe === 'week' ? stats.profit : baseUser.weekProfit,
    allTimeProfit: timeframe === 'all-time' ? stats.profit : baseUser.allTimeProfit,
  };
}
