/**
 * Achievement System
 *
 * Defines achievements that users can unlock
 * Tracks progress and unlocks based on user stats
 */

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  reward?: number // Optional monetary reward
  requirement: {
    type: 'wins' | 'streak' | 'accuracy' | 'profit' | 'predictions' | 'special'
    threshold: number
  }
  unlocked?: boolean
  unlockedAt?: string
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-win',
    name: 'First Victory',
    description: 'Win your first prediction',
    icon: '🎯',
    reward: 5,
    requirement: {
      type: 'wins',
      threshold: 1,
    },
  },
  {
    id: 'hot-streak',
    name: 'Hot Streak',
    description: 'Win 3 predictions in a row',
    icon: '🔥',
    reward: 10,
    requirement: {
      type: 'streak',
      threshold: 3,
    },
  },
  {
    id: 'prediction-master',
    name: 'Prediction Master',
    description: 'Win 10 predictions',
    icon: '👑',
    reward: 25,
    requirement: {
      type: 'wins',
      threshold: 10,
    },
  },
  {
    id: 'accuracy-king',
    name: 'Accuracy King',
    description: 'Reach 70% accuracy with 10+ predictions',
    icon: '💎',
    reward: 50,
    requirement: {
      type: 'accuracy',
      threshold: 70,
    },
  },
  {
    id: 'big-winner',
    name: 'Big Winner',
    description: 'Win $100 in a single prediction',
    icon: '💰',
    reward: 20,
    requirement: {
      type: 'profit',
      threshold: 100,
    },
  },
  {
    id: 'active-predictor',
    name: 'Active Predictor',
    description: 'Place 25 predictions',
    icon: '⚡',
    reward: 15,
    requirement: {
      type: 'predictions',
      threshold: 25,
    },
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: 'Win 5 predictions in a row',
    icon: '🚀',
    reward: 30,
    requirement: {
      type: 'streak',
      threshold: 5,
    },
  },
  {
    id: 'profit-god',
    name: 'Profit God',
    description: 'Reach $1,000 total profit',
    icon: '🤑',
    reward: 100,
    requirement: {
      type: 'profit',
      threshold: 1000,
    },
  },
]

/**
 * Check if user qualifies for any new achievements
 *
 * @param userStats Current user statistics
 * @param unlockedAchievementIds Array of already unlocked achievement IDs
 * @returns Array of newly unlocked achievements
 */
export function checkAchievements(
  userStats: {
    correctPredictions: number
    streak: number
    accuracy: number
    totalProfit: number
    totalPredictions: number
  },
  unlockedAchievementIds: string[]
): Achievement[] {
  const newlyUnlocked: Achievement[] = []

  for (const achievement of ACHIEVEMENTS) {
    // Skip if already unlocked
    if (unlockedAchievementIds.includes(achievement.id)) {
      continue
    }

    // Check if requirement is met
    let requirementMet = false

    switch (achievement.requirement.type) {
      case 'wins':
        requirementMet = userStats.correctPredictions >= achievement.requirement.threshold
        break
      case 'streak':
        requirementMet = userStats.streak >= achievement.requirement.threshold
        break
      case 'accuracy':
        requirementMet =
          userStats.accuracy >= achievement.requirement.threshold &&
          userStats.totalPredictions >= 10 // Minimum predictions for accuracy achievements
        break
      case 'profit':
        requirementMet = userStats.totalProfit >= achievement.requirement.threshold
        break
      case 'predictions':
        requirementMet = userStats.totalPredictions >= achievement.requirement.threshold
        break
      default:
        requirementMet = false
    }

    if (requirementMet) {
      newlyUnlocked.push({
        ...achievement,
        unlocked: true,
        unlockedAt: new Date().toISOString(),
      })
    }
  }

  return newlyUnlocked
}

/**
 * Get all achievements with their current unlock status
 *
 * @param unlockedAchievementIds Array of unlocked achievement IDs
 * @returns Array of all achievements with unlock status
 */
export function getAllAchievements(unlockedAchievementIds: string[]): Achievement[] {
  return ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlocked: unlockedAchievementIds.includes(achievement.id),
  }))
}

/**
 * Calculate total rewards earned from achievements
 *
 * @param unlockedAchievementIds Array of unlocked achievement IDs
 * @returns Total reward amount
 */
export function calculateAchievementRewards(unlockedAchievementIds: string[]): number {
  return ACHIEVEMENTS.filter((a) => unlockedAchievementIds.includes(a.id)).reduce(
    (total, achievement) => total + (achievement.reward || 0),
    0
  )
}

/**
 * Get achievement progress for a specific achievement
 *
 * @param achievement The achievement to check progress for
 * @param userStats Current user statistics
 * @returns Progress information including current value, required value, and percentage
 */
export function getAchievementProgress(
  achievement: Achievement,
  userStats: {
    correctPredictions: number
    streak: number
    accuracy: number
    totalProfit: number
    totalPredictions: number
  }
): {
  current: number
  required: number
  percentage: number
  label: string
} {
  let current = 0
  let label = ''
  const required = achievement.requirement.threshold

  switch (achievement.requirement.type) {
    case 'wins':
      current = userStats.correctPredictions
      label = 'wins'
      break
    case 'streak':
      current = userStats.streak
      label = 'win streak'
      break
    case 'accuracy':
      current = userStats.accuracy
      label = 'accuracy'
      break
    case 'profit':
      current = userStats.totalProfit
      label = 'profit'
      break
    case 'predictions':
      current = userStats.totalPredictions
      label = 'predictions'
      break
    default:
      current = 0
      label = 'progress'
  }

  return {
    current,
    required,
    percentage: Math.min((current / required) * 100, 100),
    label,
  }
}
