// Type definitions for PRDKT v2.0
// IMPORTANT: Use prediction terminology, NOT betting terminology (regulatory compliance)

export type PredictionPosition = 'YES' | 'NO';

export type MarketResolution = 'YES' | 'NO' | 'CANCELLED';

export type Category = 'sports' | 'crypto' | 'tech' | 'entertainment' | 'politics' | 'weird';

export interface User {
  id: string;
  username: string;
  avatar?: string;
  bio?: string;
  balance: number;
  totalWins: number;
  totalPredictions: number;  // NOT totalBets
  accuracy: number;          // NOT winRate
  streak: number;
  percentile: number;
  totalProfit?: number;      // Total profit/loss from all predictions
  marketsCreated?: number;   // Number of markets created by user
  unlockedAchievements?: string[];  // Array of unlocked achievement IDs
  createdAt: Date;
}

export interface LeaderboardUser {
  id: string;
  username: string;
  wins: number;
  accuracy: number;
  percentile: number;
  todayProfit: number;
  weekProfit: number;
  allTimeProfit: number;
}

export interface Market {
  id: string;
  creatorId: string;
  creatorUsername: string;
  creatorAvatar?: string;
  question: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaType: 'image' | 'gif' | 'video';
  yesCount: number;
  noCount: number;
  yesPercent: number;
  noPercent: number;
  volume: number;
  participants: number;
  endsAt: Date;
  resolvedAt?: Date;
  resolution?: MarketResolution;
  createdAt: Date;
  isHot?: boolean;
  isTrending?: boolean;
}

export interface Prediction {  // NOT Bet
  id: string;
  userId: string;
  marketId: string;
  position: PredictionPosition;
  stake: number;               // Amount committed
  potentialProfit: number;
  settled: boolean;
  profit?: number;
  settledAt?: Date;            // When prediction was settled/resolved
  createdAt: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
  reward?: number;
  isNew?: boolean;
}

// Calculation helpers
export interface ProfitCalculation {
  yesProfit: number;
  noProfit: number;
  yesMultiplier: number;
  noMultiplier: number;
}

// UI-specific types
export interface MarketCardData extends Market {
  profitForStake?: ProfitCalculation;
  timeRemaining?: string;
  formattedVolume?: string;
  formattedParticipants?: string;
}
