/**
 * useWinCelebration Hook
 *
 * Orchestrates the complete win celebration experience:
 * 1. Confetti animation
 * 2. Win modal display
 * 3. Achievement checking and unlocking
 * 4. Stats updates (win count, accuracy, streak, profit)
 * 5. Balance updates with rewards
 */

import { useState, useCallback } from 'react'
import { useStore } from '@/lib/store'
import { checkAchievements, type Achievement } from '@/lib/utils/achievements'

interface WinCelebrationOptions {
  marketId: string
  marketQuestion: string
  profit: number
  stake: number // Use 'stake' not 'amount' for regulatory compliance
}

export function useWinCelebration() {
  const [showWinModal, setShowWinModal] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([])
  const [celebrationData, setCelebrationData] = useState<WinCelebrationOptions | null>(null)

  // Store actions
  const incrementCorrectPredictions = useStore((state) => state.incrementCorrectPredictions)
  const updateStreak = useStore((state) => state.updateStreak)
  const addProfit = useStore((state) => state.addProfit)
  const updateBalance = useStore((state) => state.updateBalance)
  const unlockAchievement = useStore((state) => state.unlockAchievement)

  // Store selectors
  const userStats = useStore((state) => ({
    correctPredictions: state.correctPredictions,
    streak: state.streak,
    accuracy: state.accuracy,
    totalProfit: state.totalProfit,
    totalPredictions: state.totalPredictions,
  }))
  const unlockedAchievements = useStore((state) => state.unlockedAchievements)
  const username = useStore((state) => state.username)

  /**
   * Trigger complete win celebration
   */
  const celebrate = useCallback(
    (options: WinCelebrationOptions) => {
      setCelebrationData(options)

      // 1. Update win statistics immediately
      incrementCorrectPredictions()

      // 2. Update streak (will be handled by backend in production)
      const newStreak = userStats.streak + 1
      updateStreak(newStreak)

      // 3. Add profit to total
      addProfit(options.profit)

      // 4. Update balance with profit
      updateBalance(options.profit)

      // 5. Check for new achievements
      const updatedStats = {
        correctPredictions: userStats.correctPredictions + 1,
        streak: newStreak,
        accuracy: ((userStats.correctPredictions + 1) / userStats.totalPredictions) * 100,
        totalProfit: userStats.totalProfit + options.profit,
        totalPredictions: userStats.totalPredictions,
      }

      const achievements = checkAchievements(updatedStats, unlockedAchievements)

      // 6. Unlock achievements and add rewards
      let totalReward = 0
      achievements.forEach((achievement) => {
        unlockAchievement(achievement.id)
        if (achievement.reward) {
          totalReward += achievement.reward
        }
      })

      // Add achievement rewards to balance
      if (totalReward > 0) {
        updateBalance(totalReward)
      }

      setNewAchievements(achievements)

      // 7. Trigger visual celebrations
      setShowConfetti(true)
      setShowWinModal(true)

      // Reset confetti after duration
      setTimeout(() => {
        setShowConfetti(false)
      }, 3000)
    },
    [
      incrementCorrectPredictions,
      updateStreak,
      addProfit,
      updateBalance,
      unlockAchievement,
      userStats,
      unlockedAchievements,
    ]
  )

  /**
   * Close win modal
   */
  const closeWinModal = useCallback(() => {
    setShowWinModal(false)
    // Clear data after animation completes
    setTimeout(() => {
      setCelebrationData(null)
      setNewAchievements([])
    }, 300)
  }, [])

  /**
   * Handle share action
   */
  const handleShare = useCallback(() => {
    // Share functionality will be handled by ShareCard component
  }, [])

  return {
    // State
    showWinModal,
    showConfetti,
    newAchievements,
    celebrationData,
    username,

    // Actions
    celebrate,
    closeWinModal,
    handleShare,
  }
}
