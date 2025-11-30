/**
 * Leaderboard User Data Generator
 *
 * Generates complete user profiles, historical markets, and predictions
 * for all leaderboard users with perfect data consistency.
 *
 * Run: npx ts-node scripts/generate-leaderboard-data.ts
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

// ============================================================
// TYPE DEFINITIONS
// ============================================================

interface LeaderboardUser {
  id: string;
  username: string;
  wins: number;
  accuracy: number;
  percentile: number;
  todayProfit: number;
  weekProfit: number;
  allTimeProfit: number;
  isCurrentUser?: boolean;
}

interface User {
  id: string;
  username: string;
  avatar?: string;
  bio: string;
  balance: number;
  totalWins: number;
  totalPredictions: number;
  accuracy: number;
  streak: number;
  percentile: number;
  unlockedAchievements: string[];
  createdAt: Date;
}

interface Market {
  id: string;
  creatorId: string;
  creatorUsername: string;
  question: string;
  imageUrl: string;
  mediaType: 'image' | 'video';
  yesCount: number;
  noCount: number;
  yesPercent: number;
  noPercent: number;
  volume: number;
  participants: number;
  endsAt: Date;
  createdAt: Date;
  resolution?: 'YES' | 'NO';
  resolved_at?: Date;
}

interface Prediction {
  id: string;
  userId: string;
  marketId: string;
  position: 'YES' | 'NO';
  stake: number;
  profit?: number;
  potentialProfit?: number;
  settled: boolean;
  createdAt?: Date;
  settledAt?: Date;
}

// ============================================================
// LEADERBOARD DATA (from existing mockLeaderboard)
// ============================================================

const leaderboardData: LeaderboardUser[] = [
  { id: 'user-lb-1', username: 'prediction_king', wins: 487, accuracy: 82, percentile: 1, todayProfit: 324.20, weekProfit: 2456, allTimeProfit: 2340000 },
  { id: 'user-lb-2', username: 'crypto_oracle', wins: 445, accuracy: 80, percentile: 2, todayProfit: 289.50, weekProfit: 2187, allTimeProfit: 1890250 },
  { id: 'user-lb-3', username: 'trend_analyzer', wins: 423, accuracy: 79, percentile: 3, todayProfit: 267.30, weekProfit: 1998, allTimeProfit: 1567800 },
  { id: 'user-lb-4', username: 'alpha_hunter', wins: 398, accuracy: 77, percentile: 4, todayProfit: 245.80, weekProfit: 1834, allTimeProfit: 1234900 },
  { id: 'user-lb-5', username: 'cryptowhale', wins: 312, accuracy: 76, percentile: 5, todayProfit: 178.40, weekProfit: 1456, allTimeProfit: 1089450 },
  { id: 'user-lb-6', username: 'data_scientist', wins: 354, accuracy: 75, percentile: 6, todayProfit: 201.40, weekProfit: 15456, allTimeProfit: 987630 },
  { id: 'user-lb-7', username: 'prophet_trader', wins: 332, accuracy: 74, percentile: 7, todayProfit: 189.20, weekProfit: 14123, allTimeProfit: 923465 },
  { id: 'user-1', username: 'demouser', wins: 156, accuracy: 67, percentile: 8, todayProfit: 89.30, weekProfit: 987, allTimeProfit: 324750 },
  { id: 'user-lb-9', username: 'future_seer', wins: 289, accuracy: 72, percentile: 9, todayProfit: 145.80, weekProfit: 10987, allTimeProfit: 792340 },
  { id: 'user-lb-10', username: 'strategy_pro', wins: 267, accuracy: 71, percentile: 10, todayProfit: 134.60, weekProfit: 9876, allTimeProfit: 734575 },
  { id: 'user-lb-11', username: 'trend_spotter', wins: 198, accuracy: 66, percentile: 11, todayProfit: 98.20, weekProfit: 876, allTimeProfit: 267450 },
  { id: 'user-lb-12', username: 'insight_hunter', wins: 184, accuracy: 65, percentile: 12, todayProfit: 87.50, weekProfit: 789, allTimeProfit: 245830 },
  { id: 'user-lb-13', username: 'data_miner', wins: 171, accuracy: 64, percentile: 13, todayProfit: 76.80, weekProfit: 702, allTimeProfit: 224210 },
  { id: 'user-lb-14', username: 'alpha_seeker', wins: 157, accuracy: 63, percentile: 14, todayProfit: 66.10, weekProfit: 615, allTimeProfit: 202590 },
  // Realistic usernames for remaining positions
  { id: 'user-lb-16', username: 'marketmaven', wins: 140, accuracy: 60, percentile: 16, todayProfit: 48, weekProfit: 500, allTimeProfit: 175000 },
  { id: 'user-lb-17', username: 'bullish_bets', wins: 135, accuracy: 59, percentile: 17, todayProfit: 46, weekProfit: 480, allTimeProfit: 167000 },
  { id: 'user-lb-18', username: 'lucky_strike', wins: 130, accuracy: 58, percentile: 18, todayProfit: 44, weekProfit: 460, allTimeProfit: 159000 },
  { id: 'user-lb-19', username: 'whale_watcher', wins: 125, accuracy: 57, percentile: 19, todayProfit: 42, weekProfit: 440, allTimeProfit: 151000 },
  { id: 'user-lb-20', username: 'profit_seeker', wins: 120, accuracy: 56, percentile: 20, todayProfit: 40, weekProfit: 420, allTimeProfit: 143000 },
  { id: 'user-lb-21', username: 'moonshot_mike', wins: 115, accuracy: 55, percentile: 21, todayProfit: 38, weekProfit: 400, allTimeProfit: 135000 },
  { id: 'user-lb-22', username: 'chart_wizard', wins: 110, accuracy: 54, percentile: 22, todayProfit: 36, weekProfit: 380, allTimeProfit: 127000 },
  { id: 'user-lb-23', username: 'risk_taker', wins: 105, accuracy: 53, percentile: 23, todayProfit: 34, weekProfit: 360, allTimeProfit: 119000 },
  { id: 'user-lb-24', username: 'gains_goblin', wins: 100, accuracy: 52, percentile: 24, todayProfit: 32, weekProfit: 340, allTimeProfit: 111000 },
  { id: 'user-lb-25', username: 'degen_dave', wins: 95, accuracy: 51, percentile: 25, todayProfit: 30, weekProfit: 320, allTimeProfit: 103000 },
  { id: 'user-lb-26', username: 'yolo_trader', wins: 90, accuracy: 50, percentile: 26, todayProfit: 28, weekProfit: 300, allTimeProfit: 95000 },
  { id: 'user-lb-27', username: 'hodl_hero', wins: 85, accuracy: 49, percentile: 27, todayProfit: 26, weekProfit: 280, allTimeProfit: 87000 },
  { id: 'user-lb-28', username: 'bear_hunter', wins: 80, accuracy: 48, percentile: 28, todayProfit: 24, weekProfit: 260, allTimeProfit: 79000 },
  { id: 'user-lb-29', username: 'trend_rider', wins: 75, accuracy: 47, percentile: 29, todayProfit: 22, weekProfit: 240, allTimeProfit: 71000 },
  { id: 'user-lb-30', username: 'volatility_victor', wins: 70, accuracy: 46, percentile: 30, todayProfit: 20, weekProfit: 220, allTimeProfit: 63000 },
  { id: 'user-lb-31', username: 'diamond_hands', wins: 65, accuracy: 45, percentile: 31, todayProfit: 18, weekProfit: 200, allTimeProfit: 55000 },
];

// ============================================================
// BIO TEMPLATES BY PERFORMANCE TIER
// ============================================================

const bioTemplates = {
  elite: [ // Top 3 (82%+ accuracy)
    'Professional trader. Predictions are my edge 📊',
    'Markets fear me. Numbers don\'t lie 💎',
    'Built different. Top 1% predictor since 2021 🚀',
  ],
  expert: [ // 75-81% accuracy
    'Data-driven predictions. Zero emotions.',
    'Quant background. Let the models speak 📈',
    'Pattern recognition is my superpower 🧠',
    'Former hedge fund analyst. Now predicting full-time.',
  ],
  advanced: [ // 65-74% accuracy
    'Riding trends before they peak 🌊',
    'Crypto native. Been calling it since 2017.',
    'Making calculated bets, not gambles 🎯',
    'Sports + markets = my sweet spot ⚡',
    'Technical analysis meets prediction markets.',
  ],
  intermediate: [ // 55-64% accuracy
    'Learning the game one prediction at a time',
    'Grinding my way to the top 💪',
    'Just here for gains and occasional Ws',
    'Started from demo, now we here 📱',
    'Profit > ego. Always improving.',
  ],
  beginner: [ // <55% accuracy
    'New to the game but catching up fast',
    'Still figuring it out but having fun 🎲',
    'Every L is a lesson 📚',
    'Demo account graduate. Let\'s see what happens.',
  ],
};

function selectBio(accuracy: number, percentile: number): string {
  if (accuracy >= 82 || percentile <= 3) {
    return bioTemplates.elite[percentile % bioTemplates.elite.length];
  } else if (accuracy >= 75) {
    return bioTemplates.expert[percentile % bioTemplates.expert.length];
  } else if (accuracy >= 65) {
    return bioTemplates.advanced[percentile % bioTemplates.advanced.length];
  } else if (accuracy >= 55) {
    return bioTemplates.intermediate[percentile % bioTemplates.intermediate.length];
  } else {
    return bioTemplates.beginner[percentile % bioTemplates.beginner.length];
  }
}

// ============================================================
// ACHIEVEMENT CALCULATION
// ============================================================

function calculateAchievements(user: { wins: number; accuracy: number; totalPredictions: number; allTimeProfit: number }): string[] {
  const achievements: string[] = [];

  // Achievement IDs from lib/utils/achievements.ts
  // Wins-based achievements
  if (user.wins >= 1) achievements.push('first-win');        // First Victory
  if (user.wins >= 10) achievements.push('prediction-master'); // Prediction Master (10 wins)

  // Predictions count-based achievements
  if (user.totalPredictions >= 25) achievements.push('active-predictor'); // Active Predictor (25 predictions)

  // Accuracy-based achievements (require 10+ predictions)
  if (user.accuracy >= 70 && user.totalPredictions >= 10) {
    achievements.push('accuracy-king'); // Accuracy King (70%+ with 10+ predictions)
  }

  // Profit-based achievements
  if (user.allTimeProfit >= 1000) achievements.push('profit-god'); // Profit God ($1000+ total)

  // Streak achievements (estimated based on accuracy - approximation since we don't have actual streak data)
  // Hot Streak = 3 wins in a row (likely if 70%+ accuracy)
  if (user.accuracy >= 70 && user.wins >= 3) {
    achievements.push('hot-streak');
  }

  // Unstoppable = 5 wins in a row (likely if 80%+ accuracy) 
  if (user.accuracy >= 80 && user.wins >= 5) {
    achievements.push('unstoppable');
  }

  // Note: 'big-winner' ($100 in single prediction) cannot be determined from aggregate data
  // It would require individual prediction history

  return achievements;
}

// ============================================================
// USER GENERATION
// ============================================================

function generateUsers(): User[] {
  return leaderboardData.map((lbUser) => {
    const totalPredictions = Math.round(lbUser.wins / (lbUser.accuracy / 100));
    // Demo user (user-1) gets exactly $1000, others get random $1k-$11k
    const balance = lbUser.id === 'user-1' ? 1000 : (1000 + Math.random() * 10000);
    const streak = Math.max(0, Math.floor(Math.random() * (lbUser.accuracy / 5))); // Higher accuracy = higher potential streak
    const createdAt = new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);

    const user = {
      wins: lbUser.wins,
      accuracy: lbUser.accuracy,
      totalPredictions,
      allTimeProfit: lbUser.allTimeProfit,
    };

    return {
      id: lbUser.id,
      username: lbUser.username,
      avatar: undefined,
      bio: selectBio(lbUser.accuracy, lbUser.percentile),
      balance: Math.round(balance * 100) / 100,
      totalWins: lbUser.wins,
      totalPredictions,
      accuracy: lbUser.accuracy,
      streak,
      percentile: lbUser.percentile,
      unlockedAchievements: calculateAchievements(user),
      createdAt,
    };
  });
}

// ============================================================
// HISTORICAL MARKET GENERATION
// ============================================================

const marketCategories = ['crypto', 'sports', 'tech', 'culture', 'politics', 'finance'];

const marketQuestionTemplates: Record<string, string[]> = {
  crypto: [
    'Did Bitcoin reach $[X]K in [Month] [Year]?',
    'Did Ethereum surpass $[X] by end of [Month]?',
    'Did [CoinName] launch their mainnet in [Quarter] [Year]?',
    'Was [CoinName] in top 10 by market cap in [Month]?',
    'Did crypto total market cap exceed $[X]T in [Year]?',
  ],
  sports: [
    'Did [Team] win the [Tournament] in [Year]?',
    'Did [Player] score [X]+ points in [Game]?',
    'Was [Team] ranked #1 at end of [Season]?',
    'Did [Athlete] break the [Record] in [Year]?',
    'Did [Team] make playoffs in [Season]?',
  ],
  tech: [
    'Did [Company] reach $[X]B valuation in [Year]?',
    'Was [Product] released before [Date]?',
    'Did [Company] announce [Feature] in [Quarter]?',
    'Did AI model surpass [Benchmark] in [Year]?',
    'Was [Tech Event] held in person in [Year]?',
  ],
  culture: [
    'Did [Movie] gross over $[X]M in opening weekend?',
    'Did [Artist] drop album in [Month] [Year]?',
    'Was [Show] renewed for season [X] before [Month]?',
    'Did [Celebrity] win [Award] at [Event]?',
    'Did [Meme] trend #1 on Twitter in [Month]?',
  ],
  politics: [
    'Did [Policy] pass before [Date]?',
    'Was [Politician] leading polls in [Month]?',
    'Did [Country] host [Summit] in [Year]?',
    'Was unemployment below [X]% in [Month]?',
    'Did [Bill] get signed into law in [Year]?',
  ],
  finance: [
    'Did S&P 500 close above [X] in [Year]?',
    'Was inflation below [X]% in [Month]?',
    'Did [Stock] reach $[X]/share in [Quarter]?',
    'Did Fed raise rates in [Month] [Year]?',
    'Was gold above $[X]/oz at end of [Year]?',
  ],
};

function generateHistoricalMarkets(count: number, existingCount: number): Market[] {
  const markets: Market[] = [];
  // Use actual current date (November 17, 2025)
  const now = new Date('2025-11-17T12:00:00.000Z');
  const creatorIds = ['user-1', 'user-2', 'user-3', ...leaderboardData.map(u => u.id)];

  for (let i = 0; i < count; i++) {
    const marketId = `hist-market-${existingCount + i + 1}`;
    const category = marketCategories[i % marketCategories.length];
    const templates = marketQuestionTemplates[category];
    const template = templates[Math.floor(Math.random() * templates.length)];

    // Generate realistic question by filling template
    const question = template
      .replace('[X]', String(Math.floor(Math.random() * 100) + 10))
      .replace('[Month]', ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Math.floor(Math.random() * 12)])
      .replace('[Year]', String(2024))
      .replace('[Quarter]', ['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)])
      .replace(/\[.*?\]/g, 'X'); // Replace any remaining placeholders

    // Resolution date: weighted distribution for meaningful timeframe data
    // 20% within last 24 hours (Today tab)
    // 30% within last 7 days (This Week tab)
    // 50% spread over past year (All-Time tab)
    const resolvedAt = new Date(now);
    const rand = Math.random();

    if (rand < 0.2) {
      // 20% - Today (0-24 hours ago)
      const hoursAgo = Math.random() * 24;
      resolvedAt.setHours(resolvedAt.getHours() - hoursAgo);
    } else if (rand < 0.5) {
      // 30% - This Week (1-7 days ago)
      const daysAgo = 1 + (Math.random() * 6);
      resolvedAt.setDate(resolvedAt.getDate() - daysAgo);
    } else {
      // 50% - Past year (7-365 days ago)
      const daysAgo = 7 + (Math.random() * 358);
      resolvedAt.setDate(resolvedAt.getDate() - daysAgo);
    }

    const createdAt = new Date(resolvedAt);
    createdAt.setDate(createdAt.getDate() - (Math.floor(Math.random() * 30) + 7)); // 7-37 days before resolution

    const yesPercent = Math.floor(Math.random() * 80) + 10; // 10-90%
    const noPercent = 100 - yesPercent;

    const resolution: 'YES' | 'NO' = Math.random() > 0.5 ? 'YES' : 'NO';

    const creatorId = creatorIds[Math.floor(Math.random() * creatorIds.length)];
    const creator = creatorId === 'user-1' ? 'demouser' :
                    creatorId === 'user-2' ? 'alphapro' :
                    creatorId === 'user-3' ? 'trendmaster' :
                    leaderboardData.find(u => u.id === creatorId)?.username || 'unknown';

    markets.push({
      id: marketId,
      creatorId,
      creatorUsername: creator,
      question,
      imageUrl: `/images/${category}${(i % 10) + 1}.jpg`,
      mediaType: 'image',
      yesCount: Math.floor(Math.random() * 500) + 50,
      noCount: Math.floor(Math.random() * 400) + 50,
      yesPercent,
      noPercent,
      volume: Math.floor(Math.random() * 100000) + 5000,
      participants: Math.floor(Math.random() * 800) + 50,
      endsAt: resolvedAt,
      createdAt,
      resolution,
      resolved_at: resolvedAt,
    });
  }

  return markets;
}

// ============================================================
// PREDICTION HISTORY GENERATION (CRITICAL - PROFIT MATCHING)
// ============================================================

function calculatePredictionProfit(
  stake: number,
  position: 'YES' | 'NO',
  market: Market,
  isWin: boolean
): number {
  if (!isWin) {
    return -stake; // Losing prediction
  }

  // Winning prediction: share-based calculation
  const sharePrice = position === 'YES' ? market.yesPercent / 100 : market.noPercent / 100;
  const shares = stake / sharePrice;
  const payout = shares * 1.00; // Winners get $1 per share
  const grossProfit = payout - stake;
  const netProfit = grossProfit * 0.98; // 2% platform fee

  return Math.round(netProfit * 100) / 100; // Round to 2 decimals
}

function generatePredictionHistory(users: User[], historicalMarkets: Market[]): Prediction[] {
  const allPredictions: Prediction[] = [];

  users.forEach((user) => {
    const targetWins = user.totalWins;
    const targetAccuracy = user.accuracy / 100;
    const targetTotalPredictions = user.totalPredictions;
    const targetProfit = leaderboardData.find(lb => lb.id === user.id)?.allTimeProfit || 0;

    const targetLosses = targetTotalPredictions - targetWins;

    let currentProfit = 0;

    // Shuffle markets for variety (allow reuse since we need many predictions)
    const shuffledMarkets = [...historicalMarkets].sort(() => Math.random() - 0.5);
    let marketIndex = 0;

    // Pre-generate exact outcomes (true = win, false = loss) and shuffle
    const outcomes = [
      ...Array(targetWins).fill(true),
      ...Array(targetLosses).fill(false)
    ].sort(() => Math.random() - 0.5);

    let winsCreated = 0;
    let lossesCreated = 0;

    // Iterate through pre-determined outcomes
    for (const shouldWin of outcomes) {
      // Find a market with resolution
      let market;
      do {
        market = shuffledMarkets[marketIndex % shuffledMarkets.length];
        marketIndex++;
      } while (!market.resolution);

      if (shouldWin) {
        // Create winning prediction
        const position = market.resolution; // Match market resolution
        const stake = Math.floor(Math.random() * 490) + 10; // $10-$500
        const profit = calculatePredictionProfit(stake, position, market, true);

        allPredictions.push({
          id: `hist-pred-${user.id}-w${winsCreated + 1}`,
          userId: user.id,
          marketId: market.id,
          position,
          stake,
          profit,
          settled: true,
          settledAt: market.resolved_at,
          createdAt: new Date(market.createdAt.getTime() + Math.random() * (market.endsAt.getTime() - market.createdAt.getTime())),
        });

        currentProfit += profit;
        winsCreated++;
      } else {
        // Create losing prediction
        const position = market.resolution === 'YES' ? 'NO' : 'YES'; // Opposite of resolution
        const stake = Math.floor(Math.random() * 290) + 10; // $10-$300
        const profit = -stake;

        allPredictions.push({
          id: `hist-pred-${user.id}-l${lossesCreated + 1}`,
          userId: user.id,
          marketId: market.id,
          position,
          stake,
          profit,
          settled: true,
          settledAt: market.resolved_at,
          createdAt: new Date(market.createdAt.getTime() + Math.random() * (market.endsAt.getTime() - market.createdAt.getTime())),
        });

        currentProfit += profit;
        lossesCreated++;
      }
    }

    // Adjust final winning prediction to match exact target profit
    // Never adjust a losing prediction to avoid flipping it to a win
    if (allPredictions.length > 0 && Math.abs(currentProfit - targetProfit) > 1) {
      const adjustment = targetProfit - currentProfit;
      const userPredictions = allPredictions.filter(p => p.userId === user.id);

      // Find the last winning prediction (profit > 0) to adjust
      const lastWinningPrediction = userPredictions.reverse().find(p => (p.profit || 0) > 0);

      if (lastWinningPrediction && lastWinningPrediction.profit !== undefined) {
        lastWinningPrediction.profit = Math.round((lastWinningPrediction.profit + adjustment) * 100) / 100;
      }
    }

    console.log(`✓ Generated ${winsCreated} wins, ${lossesCreated} losses for ${user.username} (target: ${targetWins}/${targetLosses})`);
    const finalProfit = allPredictions.filter(p => p.userId === user.id).reduce((sum, p) => sum + (p.profit || 0), 0);
    console.log(`  Profit: $${Math.round(finalProfit)} / Target: $${targetProfit}`);
  });

  return allPredictions;
}

// ============================================================
// ACTIVE PREDICTIONS GENERATION
// ============================================================

function generateActivePredictions(users: User[], activeMarketIds: string[]): Prediction[] {
  const allPredictions: Prediction[] = [];
  const now = new Date();

  users.forEach((user, userIndex) => {
    // Skip demo user (user-1) - they should have no active predictions
    if (user.id === 'user-1') {
      console.log(`✓ Skipping active predictions for ${user.username} (demo user)`);
      return;
    }

    const predictionCount = Math.floor(Math.random() * 9) + 2; // 2-10 predictions

    for (let i = 0; i < predictionCount; i++) {
      const marketId = activeMarketIds[Math.floor(Math.random() * activeMarketIds.length)];
      const position: 'YES' | 'NO' = Math.random() > 0.5 ? 'YES' : 'NO';
      const stake = Math.floor(Math.random() * 190) + 10; // $10-$200

      // Estimate potential profit (will be calculated properly in the app)
      const estimatedSharePrice = 0.5 + (Math.random() * 0.4); // 0.5-0.9
      const estimatedShares = stake / estimatedSharePrice;
      const estimatedPayout = estimatedShares * 1.00;
      const potentialProfit = Math.round((estimatedPayout - stake) * 0.98 * 100) / 100;

      const daysAgo = Math.floor(Math.random() * 7); // Created within last 7 days
      const createdAt = new Date(now);
      createdAt.setDate(createdAt.getDate() - daysAgo);

      allPredictions.push({
        id: `pred-${user.id}-${i + 1}`,
        userId: user.id,
        marketId,
        position,
        stake,
        potentialProfit,
        settled: false,
        createdAt,
      });
    }

    console.log(`✓ Generated ${predictionCount} active predictions for ${user.username}`);
  });

  return allPredictions;
}

// ============================================================
// VALIDATION
// ============================================================

function validateData(users: User[], predictions: Prediction[], leaderboard: LeaderboardUser[]) {
  console.log('\n=== VALIDATION REPORT ===\n');

  let errors = 0;
  let warnings = 0;

  users.forEach((user) => {
    const lbUser = leaderboard.find(lb => lb.id === user.id);
    if (!lbUser) {
      console.log(`⚠️  WARNING: User ${user.username} not in leaderboard`);
      warnings++;
      return;
    }

    // Check 1: Wins match
    if (user.totalWins !== lbUser.wins) {
      console.log(`❌ ERROR: ${user.username} wins mismatch (user: ${user.totalWins}, lb: ${lbUser.wins})`);
      errors++;
    }

    // Check 2: Accuracy matches
    if (user.accuracy !== lbUser.accuracy) {
      console.log(`❌ ERROR: ${user.username} accuracy mismatch (user: ${user.accuracy}, lb: ${lbUser.accuracy})`);
      errors++;
    }

    // Check 3: Historical predictions match stats
    const userPredictions = predictions.filter(p => p.userId === user.id && p.settled);
    const wins = userPredictions.filter(p => (p.profit || 0) > 0).length;
    const actualAccuracy = userPredictions.length > 0 ? (wins / userPredictions.length * 100) : 0;
    const totalProfit = userPredictions.reduce((sum, p) => sum + (p.profit || 0), 0);

    if (Math.abs(wins - user.totalWins) > 0) {
      console.log(`❌ ERROR: ${user.username} historical wins mismatch (${wins} vs ${user.totalWins})`);
      errors++;
    }

    if (Math.abs(actualAccuracy - user.accuracy) > 2) {
      console.log(`⚠️  WARNING: ${user.username} accuracy drift (${actualAccuracy.toFixed(1)}% vs ${user.accuracy}%)`);
      warnings++;
    }

    if (Math.abs(totalProfit - lbUser.allTimeProfit) > lbUser.allTimeProfit * 0.01) {
      console.log(`⚠️  WARNING: ${user.username} profit mismatch ($${Math.round(totalProfit)} vs $${lbUser.allTimeProfit})`);
      warnings++;
    } else {
      console.log(`✓ ${user.username}: ${wins} wins, ${actualAccuracy.toFixed(1)}% accuracy, $${Math.round(totalProfit)} profit`);
    }
  });

  console.log(`\n=== SUMMARY ===`);
  console.log(`Errors: ${errors}`);
  console.log(`Warnings: ${warnings}`);
  console.log(`Status: ${errors === 0 ? '✅ PASSED' : '❌ FAILED'}\n`);

  return errors === 0;
}

// ============================================================
// OUTPUT FORMATTING
// ============================================================

function formatUserOutput(users: User[]): string {
  return users.map(user => `  {
    id: '${user.id}',
    username: '${user.username}',
    avatar: undefined,
    bio: '${user.bio.replace(/'/g, "\\'")}',
    balance: ${user.balance},
    totalWins: ${user.totalWins},
    totalPredictions: ${user.totalPredictions},
    accuracy: ${user.accuracy},
    streak: ${user.streak},
    percentile: ${user.percentile},
    unlockedAchievements: ${JSON.stringify(user.unlockedAchievements)},
    createdAt: new Date('${user.createdAt.toISOString().split('T')[0]}'),
  }`).join(',\n');
}

function formatMarketOutput(markets: Market[]): string {
  return markets.map(market => `  {
    id: '${market.id}',
    creatorId: '${market.creatorId}',
    creatorUsername: '${market.creatorUsername}',
    question: '${market.question}',
    imageUrl: '${market.imageUrl}',
    mediaType: '${market.mediaType}',
    yesCount: ${market.yesCount},
    noCount: ${market.noCount},
    yesPercent: ${market.yesPercent},
    noPercent: ${market.noPercent},
    volume: ${market.volume},
    participants: ${market.participants},
    endsAt: new Date('${market.endsAt.toISOString()}'),
    createdAt: new Date('${market.createdAt.toISOString()}'),
    resolution: '${market.resolution}',
    resolved_at: new Date('${market.resolved_at?.toISOString()}'),
  }`).join(',\n');
}

function formatPredictionOutput(predictions: Prediction[]): string {
  return predictions.map(pred => `  {
    id: '${pred.id}',
    userId: '${pred.userId}',
    marketId: '${pred.marketId}',
    position: '${pred.position}',
    stake: ${pred.stake},${pred.profit !== undefined ? `
    profit: ${pred.profit},` : ''}${pred.potentialProfit !== undefined ? `
    potentialProfit: ${pred.potentialProfit},` : ''}
    settled: ${pred.settled},${pred.settledAt ? `
    settledAt: new Date('${pred.settledAt.toISOString()}'),` : ''}${pred.createdAt ? `
    createdAt: new Date('${pred.createdAt.toISOString()}'),` : ''}
  }`).join(',\n');
}

// ============================================================
// MAIN EXECUTION
// ============================================================

async function main() {
  console.log('🚀 Starting Leaderboard Data Generation...\n');

  // Step 1: Generate users
  console.log('📝 Generating 31 user profiles...');
  const users = generateUsers();
  console.log(`✓ Generated ${users.length} users\n`);

  // Step 2: Generate historical markets (need ~400 for all predictions)
  console.log('📊 Generating 400 historical markets...');
  const historicalMarkets = generateHistoricalMarkets(400, 30); // 30 already exist
  console.log(`✓ Generated ${historicalMarkets.length} markets\n`);

  // Step 3: Generate prediction history
  console.log('🎯 Generating historical predictions...');
  const predictionHistory = generatePredictionHistory(users, historicalMarkets);
  console.log(`✓ Generated ${predictionHistory.length} historical predictions\n`);

  // Step 4: Generate active predictions (assume 20 active markets exist)
  console.log('⚡ Generating active predictions...');
  const activeMarketIds = Array.from({ length: 20 }, (_, i) => `market-${i + 1}`);
  const activePredictions = generateActivePredictions(users, activeMarketIds);
  console.log(`✓ Generated ${activePredictions.length} active predictions\n`);

  // Step 5: Validate all data
  console.log('🔍 Validating data consistency...');
  const isValid = validateData(users, predictionHistory, leaderboardData);

  if (!isValid) {
    console.log('❌ Validation failed. Please review errors above.');
    process.exit(1);
  }

  // Step 6: Write output files
  console.log('\n📝 Writing output files...');

  const outputDir = join(__dirname, '../lib/api/mock/generated-data');

  writeFileSync(join(outputDir, 'users.ts'), `// Generated Users (31 new users)\nexport const generatedUsers = [\n${formatUserOutput(users)}\n];\n`);
  writeFileSync(join(outputDir, 'markets.ts'), `// Generated Historical Markets (70 new)\nexport const generatedHistoricalMarkets = [\n${formatMarketOutput(historicalMarkets)}\n];\n`);
  writeFileSync(join(outputDir, 'history.ts'), `// Generated Prediction History\nexport const generatedPredictionHistory = [\n${formatPredictionOutput(predictionHistory)}\n];\n`);
  writeFileSync(join(outputDir, 'active.ts'), `// Generated Active Predictions\nexport const generatedActivePredictions = [\n${formatPredictionOutput(activePredictions)}\n];\n`);

  console.log(`✓ Files written to ${outputDir}/\n`);

  console.log('✅ Generation complete!');
  console.log('\nNext steps:');
  console.log('1. Review generated files in generated-data/');
  console.log('2. Copy arrays into lib/api/mock/data.ts');
  console.log('3. Test in browser: /users/prediction_king');
}

main().catch(console.error);
