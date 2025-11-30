import { describe, it, expect } from 'vitest';
import {
  calculateProfit,
  calculateMultiplier,
  calculateReturn,
  calculateAccuracy,
  calculatePercentile,
  calculatePlatformFee,
  formatNumber,
  formatCurrency,
  formatPercentage,
} from '@/lib/utils/calculations';

describe('Profit Calculations', () => {
  describe('calculateProfit', () => {
    it('should calculate correct profit for YES prediction at 60%', () => {
      const profit = calculateProfit(10, 60);
      // (10 / 0.6 - 10) * 0.98 = (16.67 - 10) * 0.98 = 6.67 * 0.98 = 6.53
      expect(profit).toBeCloseTo(6.53, 2);
    });

    it('should calculate correct profit for NO prediction at 40%', () => {
      const profit = calculateProfit(10, 40);
      // (10 / 0.4 - 10) * 0.98 = (25 - 10) * 0.98 = 15 * 0.98 = 14.70
      expect(profit).toBeCloseTo(14.70, 2);
    });

    it('should include 2% platform fee in calculation', () => {
      const profit = calculateProfit(100, 50);
      // (100 / 0.5 - 100) * 0.98 = (200 - 100) * 0.98 = 100 * 0.98 = 98
      expect(profit).toBe(98);
    });

    it('should return 0 for zero stake', () => {
      expect(calculateProfit(0, 50)).toBe(0);
    });

    it('should return 0 for negative stake', () => {
      expect(calculateProfit(-10, 50)).toBe(0);
    });

    it('should return 0 for zero percent', () => {
      expect(calculateProfit(10, 0)).toBe(0);
    });

    it('should return 0 for negative percent', () => {
      expect(calculateProfit(10, -10)).toBe(0);
    });

    it('should return 0 for 100 percent (edge case)', () => {
      expect(calculateProfit(10, 100)).toBe(0);
    });

    it('should handle very small percentages correctly', () => {
      const profit = calculateProfit(10, 5);
      // (10 / 0.05 - 10) * 0.98 = (200 - 10) * 0.98 = 190 * 0.98 = 186.20
      expect(profit).toBeCloseTo(186.20, 2);
    });

    it('should handle very large stakes correctly', () => {
      const profit = calculateProfit(1000, 50);
      // (1000 / 0.5 - 1000) * 0.98 = (2000 - 1000) * 0.98 = 1000 * 0.98 = 980
      expect(profit).toBe(980);
    });
  });

  describe('calculateMultiplier', () => {
    it('should calculate 2x multiplier for 50%', () => {
      expect(calculateMultiplier(50)).toBe(2);
    });

    it('should calculate 2.5x multiplier for 40%', () => {
      expect(calculateMultiplier(40)).toBe(2.5);
    });

    it('should calculate 1.67x multiplier for 60%', () => {
      expect(calculateMultiplier(60)).toBeCloseTo(1.67, 2);
    });

    it('should calculate 4x multiplier for 25%', () => {
      expect(calculateMultiplier(25)).toBe(4);
    });

    it('should calculate 10x multiplier for 10%', () => {
      expect(calculateMultiplier(10)).toBe(10);
    });

    it('should return 0 for zero percent', () => {
      expect(calculateMultiplier(0)).toBe(0);
    });

    it('should return 0 for 100 percent', () => {
      expect(calculateMultiplier(100)).toBe(0);
    });

    it('should return 0 for negative percent', () => {
      expect(calculateMultiplier(-10)).toBe(0);
    });

    it('should handle very small percentages', () => {
      expect(calculateMultiplier(1)).toBe(100);
    });
  });

  describe('calculateReturn', () => {
    it('should calculate total return (stake + profit)', () => {
      const returnValue = calculateReturn(10, 60);
      const profit = calculateProfit(10, 60);
      expect(returnValue).toBe(10 + profit);
    });

    it('should return stake when profit is 0', () => {
      expect(calculateReturn(10, 0)).toBe(10);
    });

    it('should handle large stakes', () => {
      const stake = 1000;
      const returnValue = calculateReturn(stake, 50);
      expect(returnValue).toBe(stake + calculateProfit(stake, 50));
    });
  });

  describe('calculatePlatformFee', () => {
    it('should calculate 2% fee correctly', () => {
      expect(calculatePlatformFee(100)).toBe(2);
    });

    it('should calculate fee for decimal profit', () => {
      expect(calculatePlatformFee(15.50)).toBeCloseTo(0.31, 2);
    });

    it('should handle zero profit', () => {
      expect(calculatePlatformFee(0)).toBe(0);
    });

    it('should handle negative profit (loss)', () => {
      expect(calculatePlatformFee(-10)).toBeCloseTo(-0.20, 2);
    });
  });
});

describe('Statistics Calculations', () => {
  describe('calculateAccuracy', () => {
    it('should calculate 100% accuracy for all correct', () => {
      expect(calculateAccuracy(10, 10)).toBe(100);
    });

    it('should calculate 0% accuracy for all incorrect', () => {
      expect(calculateAccuracy(0, 10)).toBe(0);
    });

    it('should calculate 50% accuracy for half correct', () => {
      expect(calculateAccuracy(5, 10)).toBe(50);
    });

    it('should calculate 75% accuracy correctly', () => {
      expect(calculateAccuracy(75, 100)).toBe(75);
    });

    it('should handle decimal percentages', () => {
      expect(calculateAccuracy(2, 3)).toBeCloseTo(66.67, 2);
    });

    it('should return 0 for zero total predictions', () => {
      expect(calculateAccuracy(0, 0)).toBe(0);
    });

    it('should handle negative correct (edge case)', () => {
      expect(calculateAccuracy(-5, 10)).toBe(-50);
    });
  });

  describe('calculatePercentile', () => {
    it('should calculate top 1% for rank 1 of 100', () => {
      expect(calculatePercentile(1, 100)).toBe(100);
    });

    it('should calculate bottom 1% for last rank', () => {
      expect(calculatePercentile(100, 100)).toBe(1);
    });

    it('should calculate 50th percentile correctly', () => {
      expect(calculatePercentile(50, 100)).toBe(51);
    });

    it('should calculate top 10% for rank 10 of 100', () => {
      expect(calculatePercentile(10, 100)).toBe(91);
    });

    it('should handle single user (100%)', () => {
      expect(calculatePercentile(1, 1)).toBe(100);
    });

    it('should return 0 for zero total users', () => {
      expect(calculatePercentile(1, 0)).toBe(0);
    });

    it('should return 0 for invalid rank (too low)', () => {
      expect(calculatePercentile(0, 100)).toBe(0);
    });

    it('should return 0 for invalid rank (too high)', () => {
      expect(calculatePercentile(101, 100)).toBe(0);
    });

    it('should round percentile to nearest integer', () => {
      // Rank 33 of 100 = (100 - 33 + 1) / 100 = 68%
      expect(calculatePercentile(33, 100)).toBe(68);
    });
  });
});

describe('Formatting Functions', () => {
  describe('formatNumber', () => {
    it('should format billions with B suffix', () => {
      expect(formatNumber(1_500_000_000)).toBe('1.5B');
    });

    it('should format millions with M suffix', () => {
      expect(formatNumber(2_350_000)).toBe('2.4M'); // Rounds up
    });

    it('should format thousands with K suffix', () => {
      expect(formatNumber(15_200)).toBe('15.2K');
    });

    it('should not format numbers under 1000', () => {
      expect(formatNumber(999)).toBe('999');
      expect(formatNumber(500)).toBe('500');
      expect(formatNumber(1)).toBe('1');
    });

    it('should handle exactly 1000', () => {
      expect(formatNumber(1000)).toBe('1.0K');
    });

    it('should handle exactly 1 million', () => {
      expect(formatNumber(1_000_000)).toBe('1.0M');
    });

    it('should handle exactly 1 billion', () => {
      expect(formatNumber(1_000_000_000)).toBe('1.0B');
    });

    it('should respect custom decimal places', () => {
      expect(formatNumber(1_500_000, 2)).toBe('1.50M');
      expect(formatNumber(15_200, 0)).toBe('15K');
    });

    it('should handle zero', () => {
      expect(formatNumber(0)).toBe('0');
    });
  });

  describe('formatCurrency', () => {
    it('should format currency with 2 decimals by default', () => {
      expect(formatCurrency(10)).toBe('$10.00');
    });

    it('should format currency with cents', () => {
      expect(formatCurrency(10.50)).toBe('$10.50');
    });

    it('should format large amounts', () => {
      expect(formatCurrency(1234.56)).toBe('$1234.56');
    });

    it('should format zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should handle negative amounts', () => {
      expect(formatCurrency(-10.50)).toBe('$-10.50');
    });

    it('should respect custom decimal places', () => {
      expect(formatCurrency(10.5, 0)).toBe('$10');
      expect(formatCurrency(10.5, 3)).toBe('$10.500');
    });

    it('should round to specified decimals', () => {
      expect(formatCurrency(10.556, 2)).toBe('$10.56');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentage with % sign', () => {
      expect(formatPercentage(50)).toBe('50%');
    });

    it('should format with 0 decimals by default', () => {
      expect(formatPercentage(50.5)).toBe('50%');
    });

    it('should respect custom decimal places', () => {
      expect(formatPercentage(50.5, 1)).toBe('50.5%');
      expect(formatPercentage(50.55, 2)).toBe('50.55%');
    });

    it('should format 100%', () => {
      expect(formatPercentage(100)).toBe('100%');
    });

    it('should format 0%', () => {
      expect(formatPercentage(0)).toBe('0%');
    });

    it('should handle decimal percentages', () => {
      expect(formatPercentage(66.666, 2)).toBe('66.67%');
    });
  });
});

describe('Integration Tests - Real-world Scenarios', () => {
  it('should correctly calculate full prediction flow', () => {
    const stake = 10;
    const yesPercent = 60;
    const noPercent = 40;

    const yesProfit = calculateProfit(stake, yesPercent);
    const noProfit = calculateProfit(stake, noPercent);

    expect(yesProfit).toBeCloseTo(6.53, 2);
    expect(noProfit).toBeCloseTo(14.70, 2);

    const yesReturn = calculateReturn(stake, yesPercent);
    const noReturn = calculateReturn(stake, noPercent);

    expect(yesReturn).toBeCloseTo(16.53, 2);
    expect(noReturn).toBeCloseTo(24.70, 2);
  });

  it('should calculate leaderboard position correctly', () => {
    const userRank = 15;
    const totalUsers = 1000;
    const percentile = calculatePercentile(userRank, totalUsers);

    expect(percentile).toBe(99); // Top 1%
  });

  it('should format prediction display values correctly', () => {
    const volume = 28_300;
    const participants = 15_200;
    const profit = 16.53;

    expect(formatNumber(volume)).toBe('28.3K');
    expect(formatNumber(participants)).toBe('15.2K');
    expect(formatCurrency(profit)).toBe('$16.53');
  });

  it('should calculate user stats correctly', () => {
    const correctPredictions = 75;
    const totalPredictions = 100;
    const accuracy = calculateAccuracy(correctPredictions, totalPredictions);

    expect(accuracy).toBe(75);
    expect(formatPercentage(accuracy)).toBe('75%');
  });
});

describe('Edge Cases and Error Handling', () => {
  it('should handle very small stakes', () => {
    const profit = calculateProfit(0.01, 50);
    expect(profit).toBeGreaterThan(0);
  });

  it('should handle very high percentages (near 100%)', () => {
    const profit = calculateProfit(10, 99);
    expect(profit).toBeGreaterThan(0);
    expect(profit).toBeLessThan(1);
  });

  it('should handle very low percentages (near 0%)', () => {
    const profit = calculateProfit(10, 1);
    expect(profit).toBeGreaterThan(500);
  });

  it('should maintain precision with decimal stakes', () => {
    const profit = calculateProfit(10.55, 62.3);
    expect(profit).toBeCloseTo(6.19, 2);
  });
});
