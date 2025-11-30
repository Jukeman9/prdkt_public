'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { Achievement } from '@/lib/utils/achievements'

interface AchievementUnlockProps {
  achievements: Achievement[]
  onComplete?: () => void
  displayDuration?: number // Duration per achievement in ms, default 3000ms
}

/**
 * AchievementUnlock Component
 *
 * Displays achievement unlock notifications
 * Shows each achievement for 3 seconds
 * Stacks if multiple achievements unlocked
 * Queues and shows them sequentially
 */
export function AchievementUnlock({
  achievements,
  onComplete,
  displayDuration = 3000,
}: AchievementUnlockProps) {
  const [queue, setQueue] = useState<Achievement[]>([])
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null)

  // Initialize queue when achievements prop changes
  useEffect(() => {
    if (achievements.length > 0) {
      setQueue([...achievements])
    }
  }, [achievements])

  // Process queue
  useEffect(() => {
    if (queue.length === 0 || currentAchievement) return

    // Show next achievement in queue
    const next = queue[0]
    setCurrentAchievement(next)

    // Remove from queue and show next after duration
    const timer = setTimeout(() => {
      setCurrentAchievement(null)
      setQueue((prev) => prev.slice(1))

      // Call onComplete when queue is empty
      if (queue.length === 1) {
        onComplete?.()
      }
    }, displayDuration)

    return () => clearTimeout(timer)
  }, [queue, currentAchievement, displayDuration, onComplete])

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <AnimatePresence mode="wait">
        {currentAchievement && (
          <motion.div
            key={currentAchievement.id}
            initial={{ y: -100, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -100, opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="bg-gradient-to-br from-neon-purple/20 to-neon-pink/20 backdrop-blur-md border border-neon-purple/40 rounded-2xl p-6 shadow-xl shadow-purple-500/25 max-w-sm mx-4"
          >
            <div className="flex items-center gap-4">
              {/* Achievement icon */}
              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center shadow-lg shadow-purple-500/50"
              >
                <span className="text-3xl">{currentAchievement.icon}</span>
              </motion.div>

              {/* Achievement details */}
              <div className="flex-1 min-w-0">
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="text-xs text-neon-purple font-bold uppercase tracking-wider mb-1">
                    Achievement Unlocked!
                  </div>
                  <div className="text-white font-bold text-lg">
                    {currentAchievement.name}
                  </div>
                  <div className="text-text-secondary text-sm mt-1">
                    {currentAchievement.description}
                  </div>
                  {currentAchievement.reward && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: 'spring' }}
                      className="mt-2 inline-flex items-center gap-1 bg-neon-lime/20 border border-neon-lime/40 rounded-full px-3 py-1 text-neon-lime text-sm font-bold"
                    >
                      <span>+${currentAchievement.reward}</span>
                      <span className="text-xs">reward</span>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            </div>

            {/* Queue indicator */}
            {queue.length > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-3 pt-3 border-t border-white/10 text-center text-xs text-text-tertiary"
              >
                +{queue.length - 1} more achievement{queue.length > 2 ? 's' : ''}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
