import type { Market, User, Prediction, Achievement } from '@/lib/types/models';
import { mockMarkets, mockUsers, mockPredictions, mockAchievements } from './data';
import { shuffleArray } from '@/lib/utils/array';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Random delay between 200-500ms
const randomDelay = () => delay(200 + Math.random() * 300);

/**
 * Fetch all markets (shuffled for random presentation)
 */
export async function fetchMarkets(): Promise<Market[]> {
  // await randomDelay(); // Disabled for demo speed

  return shuffleArray(mockMarkets);
}

/**
 * Fetch trending markets (hot or trending, shuffled)
 */
export async function fetchTrendingMarkets(): Promise<Market[]> {
  // await randomDelay(); // Disabled for demo speed

  const trending = mockMarkets.filter(market => market.isHot || market.isTrending);
  return shuffleArray(trending);
}

/**
 * Fetch single market by ID
 */
export async function fetchMarket(id: string): Promise<Market | null> {
  // await randomDelay(); // Disabled for demo speed

  return mockMarkets.find(market => market.id === id) || null;
}

/**
 * Fetch user profile
 */
export async function fetchUser(id: string): Promise<User | null> {
  // await randomDelay(); // Disabled for demo speed

  return mockUsers.find(user => user.id === id) || null;
}

/**
 * Fetch user's active predictions
 */
export async function fetchUserPredictions(userId: string): Promise<Prediction[]> {
  // await randomDelay(); // Disabled for demo speed

  return mockPredictions.filter(pred => pred.userId === userId);
}

/**
 * Fetch user achievements
 */
export async function fetchAchievements(userId: string): Promise<Achievement[]> {
  // await randomDelay(); // Disabled for demo speed

  return mockAchievements;
}

/**
 * Place a prediction (simulate API call)
 */
export async function placePrediction(
  marketId: string,
  position: 'YES' | 'NO',
  stake: number
): Promise<Prediction> {
  // await randomDelay(); // Disabled for demo speed

  // Simulate creating a new prediction
  const market = mockMarkets.find(m => m.id === marketId);
  if (!market) {
    throw new Error('Market not found');
  }

  // Calculate potential profit
  const probability = position === 'YES' ? market.yesPercent / 100 : market.noPercent / 100;
  const rawProfit = (stake / probability) - stake;
  const potentialProfit = rawProfit * 0.98; // 2% platform fee

  const newPrediction: Prediction = {
    id: `pred-${Date.now()}`,
    userId: 'user-1', // Current user
    marketId,
    position,
    stake,
    potentialProfit,
    settled: false,
    createdAt: new Date(),
  };

  return newPrediction;
}

/**
 * Create a new market (simulate API call)
 */
export async function createMarket(data: {
  question: string;
  duration: number; // days
}): Promise<Market> {
  // await randomDelay(); // Disabled for demo speed

  const endsAt = new Date();
  endsAt.setDate(endsAt.getDate() + data.duration);

  const newMarket: Market = {
    id: `market-${Date.now()}`,
    creatorId: 'user-1',
    creatorUsername: 'cryptowhale',
    question: data.question,
    mediaType: 'image', // Default to image for now
    yesCount: 0,
    noCount: 0,
    yesPercent: 50,
    noPercent: 50,
    volume: 0,
    participants: 0,
    endsAt,
    createdAt: new Date(),
  };

  return newMarket;
}

/**
 * Fetch leaderboard by period
 */
export async function fetchLeaderboard(period: 'daily' | 'weekly' | 'all-time'): Promise<User[]> {
  // await randomDelay(); // Disabled for demo speed

  // Sort by accuracy for demo
  return [...mockUsers].sort((a, b) => b.accuracy - a.accuracy);
}

/**
 * Fetch user profile with full data
 */
export async function getUserProfile(userId: string): Promise<User | null> {
  // await randomDelay(); // Disabled for demo speed
  return mockUsers.find(user => user.id === userId) || null;
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<User>
): Promise<User> {
  // await randomDelay(); // Disabled for demo speed

  const user = mockUsers.find(u => u.id === userId);
  if (!user) {
    throw new Error('User not found');
  }

  const updatedUser = { ...user, ...updates };
  return updatedUser;
}

/**
 * Get user stats
 */
export async function getUserStats(userId: string): Promise<{
  totalPredictions: number;
  totalWins: number;
  accuracy: number;
  streak: number;
  totalProfit: number;
}> {
  // await randomDelay(); // Disabled for demo speed

  const user = mockUsers.find(u => u.id === userId);
  if (!user) {
    throw new Error('User not found');
  }

  return {
    totalPredictions: user.totalPredictions || 0,
    totalWins: user.totalWins || 0,
    accuracy: user.accuracy || 0,
    streak: user.streak || 0,
    totalProfit: user.totalProfit || 0,
  };
}

/**
 * Get user's prediction history
 */
export async function getUserPredictionHistory(
  userId: string,
  limit?: number
): Promise<Prediction[]> {
  // await randomDelay(); // Disabled for demo speed

  let predictions = mockPredictions.filter(pred => pred.userId === userId);

  if (limit) {
    predictions = predictions.slice(0, limit);
  }

  return predictions;
}

/**
 * Get market details with full information
 */
export async function getMarketDetails(marketId: string): Promise<Market | null> {
  // await randomDelay(); // Disabled for demo speed
  return mockMarkets.find(market => market.id === marketId) || null;
}

/**
 * Get market participants (simplified for MVP)
 */
export async function getMarketParticipants(
  marketId: string
): Promise<{ count: number; recent: User[] }> {
  // await randomDelay(); // Disabled for demo speed

  const market = mockMarkets.find(m => m.id === marketId);
  if (!market) {
    throw new Error('Market not found');
  }

  // Return first 5 users as "recent participants"
  return {
    count: market.participants,
    recent: mockUsers.slice(0, 5),
  };
}

/**
 * Get market comments (placeholder for social features)
 */
export async function getMarketComments(
  marketId: string
): Promise<Array<{ id: string; userId: string; comment: string; createdAt: Date }>> {
  // await randomDelay(); // Disabled for demo speed

  // Placeholder - will be implemented with social features
  return [];
}

/**
 * Search markets by query
 */
export async function searchMarkets(query: string): Promise<Market[]> {
  // await randomDelay(); // Disabled for demo speed

  const lowerQuery = query.toLowerCase();

  return mockMarkets.filter(
    market =>
      market.question.toLowerCase().includes(lowerQuery) ||
      market.creatorUsername.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Follow a user
 */
export async function followUser(userId: string, targetUserId: string): Promise<void> {
  // await randomDelay(); // Disabled for demo speed
  // Placeholder - will update user relationships when implemented
}

/**
 * Unfollow a user
 */
export async function unfollowUser(userId: string, targetUserId: string): Promise<void> {
  // await randomDelay(); // Disabled for demo speed
  // Placeholder - will update user relationships when implemented
}

/**
 * Get followers
 */
export async function getFollowers(userId: string): Promise<User[]> {
  // await randomDelay(); // Disabled for demo speed
  // Placeholder - return empty array for now
  return [];
}

/**
 * Get following
 */
export async function getFollowing(userId: string): Promise<User[]> {
  // await randomDelay(); // Disabled for demo speed
  // Placeholder - return empty array for now
  return [];
}

/**
 * Get leaderboard with different time periods
 */
export async function getLeaderboard(
  period: 'today' | 'week' | 'all-time',
  limit?: number
): Promise<User[]> {
  // await randomDelay(); // Disabled for demo speed

  // Sort by total profit for demo
  let leaderboard = [...mockUsers].sort((a, b) =>
    (b.totalProfit || 0) - (a.totalProfit || 0)
  );

  if (limit) {
    leaderboard = leaderboard.slice(0, limit);
  }

  return leaderboard;
}

/**
 * Get user rank in leaderboard
 */
export async function getUserRank(
  userId: string,
  period: 'today' | 'week' | 'all-time'
): Promise<{ rank: number; percentile: number }> {
  // await randomDelay(); // Disabled for demo speed

  const leaderboard = await getLeaderboard(period);
  const rank = leaderboard.findIndex(user => user.id === userId) + 1;

  if (rank === 0) {
    return { rank: 0, percentile: 100 };
  }

  const percentile = Math.round(((leaderboard.length - rank) / leaderboard.length) * 100);

  return { rank, percentile };
}

/**
 * Check achievements for user
 */
export async function checkAchievements(userId: string): Promise<Achievement[]> {
  // await randomDelay(); // Disabled for demo speed

  const user = mockUsers.find(u => u.id === userId);
  if (!user) {
    return [];
  }

  // Simple achievement logic for demo
  const earnedAchievements: Achievement[] = [];

  mockAchievements.forEach(achievement => {
    let earned = false;

    switch (achievement.id) {
      case 'first-prediction':
        earned = (user.totalPredictions || 0) >= 1;
        break;
      case 'prediction-streak-5':
        earned = (user.streak || 0) >= 5;
        break;
      case 'accurate-predictor':
        earned = (user.accuracy || 0) >= 70;
        break;
      case 'profit-100':
        earned = (user.totalProfit || 0) >= 100;
        break;
      case 'market-creator':
        earned = (user.marketsCreated || 0) >= 1;
        break;
      default:
        earned = false;
    }

    if (earned) {
      earnedAchievements.push(achievement);
    }
  });

  return earnedAchievements;
}

/**
 * Unlock achievement for user
 */
export async function unlockAchievement(
  userId: string,
  achievementId: string
): Promise<Achievement | null> {
  // await randomDelay(); // Disabled for demo speed

  const achievement = mockAchievements.find(a => a.id === achievementId);
  return achievement || null;
}

/**
 * Error simulation helper (for testing error states)
 * Now includes 5% random failure rate for realistic testing
 */
export async function simulateError(errorType: 'network' | 'auth' | 'validation'): Promise<never> {
  // await randomDelay(); // Disabled for demo speed

  switch (errorType) {
    case 'network':
      throw new Error('Network error: Unable to connect to server');
    case 'auth':
      throw new Error('Authentication error: Please log in again');
    case 'validation':
      throw new Error('Validation error: Invalid input data');
    default:
      throw new Error('Unknown error occurred');
  }
}

/**
 * Random failure simulation (5% failure rate)
 */
export function maybeSimulateFailure(): void {
  if (Math.random() < 0.05) {
    throw new Error('Random API failure (simulated)');
  }
}
