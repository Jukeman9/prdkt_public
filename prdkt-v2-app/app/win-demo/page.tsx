'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { WinModal, ConfettiEffect, AchievementUnlock } from '@/components/features/win-celebration'
import { ShareCard } from '@/components/features/win-celebration/share-card'
import { useWinCelebration } from '@/lib/hooks/use-win-celebration'
import { useStore } from '@/lib/store'
import { Card } from '@/components/ui/card'

/**
 * Win Celebration Demo Page
 *
 * Test page to demonstrate and validate Phase 5 components:
 * - Win modal with profit display
 * - Confetti animation
 * - Achievement unlock
 * - Share card generation
 * - Win rate tracking
 */
export default function WinDemoPage() {
  const {
    showWinModal,
    showConfetti,
    newAchievements,
    celebrationData,
    username,
    celebrate,
    closeWinModal,
    handleShare,
  } = useWinCelebration()

  const [testProfit, setTestProfit] = useState(50)

  // User stats from store
  const userStats = useStore((state) => ({
    balance: state.balance,
    correctPredictions: state.correctPredictions,
    totalPredictions: state.totalPredictions,
    accuracy: state.accuracy,
    streak: state.streak,
    totalProfit: state.totalProfit,
    unlockedAchievements: state.unlockedAchievements,
  }))

  const handleTriggerWin = () => {
    celebrate({
      marketId: 'test-market-1',
      marketQuestion: 'Will Bitcoin reach $100k by end of 2024?',
      profit: testProfit,
      stake: 10,
    })
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-gradient bg-gradient-to-r from-neon-cyan to-neon-blue bg-clip-text text-transparent mb-2">
            Win Celebration Demo
          </h1>
          <p className="text-text-secondary">
            Test Phase 5: Win celebration system components
          </p>
        </div>

        {/* Controls */}
        <Card className="p-6 bg-surface border-border-default">
          <h2 className="text-xl font-bold mb-4">Controls</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Test Profit Amount: ${testProfit}
              </label>
              <input
                type="range"
                min="5"
                max="500"
                step="5"
                value={testProfit}
                onChange={(e) => setTestProfit(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <Button
              onClick={handleTriggerWin}
              className="w-full bg-gradient-to-r from-neon-lime to-green-400 hover:from-neon-lime/90 hover:to-green-400/90 text-black font-bold"
            >
              🎉 Trigger Win Celebration
            </Button>
          </div>
        </Card>

        {/* Current Stats */}
        <Card className="p-6 bg-surface border-border-default">
          <h2 className="text-xl font-bold mb-4">Current Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-surface-raised rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-cyan">
                ${userStats.balance.toFixed(2)}
              </div>
              <div className="text-xs text-text-secondary mt-1">Balance</div>
            </div>
            <div className="bg-surface-raised rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-lime">
                {userStats.correctPredictions}
              </div>
              <div className="text-xs text-text-secondary mt-1">Wins</div>
            </div>
            <div className="bg-surface-raised rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-blue">
                {userStats.accuracy.toFixed(1)}%
              </div>
              <div className="text-xs text-text-secondary mt-1">Accuracy</div>
            </div>
            <div className="bg-surface-raised rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {userStats.streak}
              </div>
              <div className="text-xs text-text-secondary mt-1">Streak</div>
            </div>
            <div className="bg-surface-raised rounded-xl p-4 text-center col-span-2">
              <div className="text-2xl font-bold text-green-400">
                ${userStats.totalProfit.toFixed(2)}
              </div>
              <div className="text-xs text-text-secondary mt-1">Total Profit</div>
            </div>
            <div className="bg-surface-raised rounded-xl p-4 text-center col-span-2">
              <div className="text-2xl font-bold text-neon-purple">
                {userStats.unlockedAchievements.length}
              </div>
              <div className="text-xs text-text-secondary mt-1">Achievements</div>
            </div>
          </div>
        </Card>

        {/* Share Card Preview */}
        {celebrationData && (
          <Card className="p-6 bg-surface border-border-default">
            <h2 className="text-xl font-bold mb-4">Share Card</h2>
            <ShareCard
              profit={celebrationData.profit}
              marketQuestion={celebrationData.marketQuestion}
              username={username}
            />
          </Card>
        )}

        {/* Unlocked Achievements */}
        {userStats.unlockedAchievements.length > 0 && (
          <Card className="p-6 bg-surface border-border-default">
            <h2 className="text-xl font-bold mb-4">Unlocked Achievements</h2>
            <div className="flex flex-wrap gap-2">
              {userStats.unlockedAchievements.map((achievementId) => (
                <div
                  key={achievementId}
                  className="bg-gradient-to-br from-neon-purple/20 to-neon-pink/20 border border-neon-purple/40 rounded-xl px-4 py-2 text-sm font-medium"
                >
                  {achievementId}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Component Status */}
        <Card className="p-6 bg-surface border-border-default">
          <h2 className="text-xl font-bold mb-4">Component Status</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Win Modal:</span>
              <span className={showWinModal ? 'text-neon-lime' : 'text-text-tertiary'}>
                {showWinModal ? 'Visible' : 'Hidden'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Confetti:</span>
              <span className={showConfetti ? 'text-neon-lime' : 'text-text-tertiary'}>
                {showConfetti ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">New Achievements:</span>
              <span className="text-neon-purple">
                {newAchievements.length} unlocked
              </span>
            </div>
          </div>
        </Card>

        {/* Validation Checklist */}
        <Card className="p-6 bg-surface border-border-default">
          <h2 className="text-xl font-bold mb-4">Phase 5 Validation Checklist</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="text-green-400">✅</div>
              <div className="text-sm">
                <div className="font-medium">Step 5.1: Win Modal</div>
                <div className="text-text-secondary">
                  Large &quot;YOU WON!&quot; text, profit display, share button, auto-dismiss
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-green-400">✅</div>
              <div className="text-sm">
                <div className="font-medium">Step 5.2: Confetti Effect</div>
                <div className="text-text-secondary">
                  Green and gold colors, 3-second duration, full viewport
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-green-400">✅</div>
              <div className="text-sm">
                <div className="font-medium">Step 5.3: Share Card Generator</div>
                <div className="text-text-secondary">
                  PRDKT branding, win amount, market question, user handle
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-green-400">✅</div>
              <div className="text-sm">
                <div className="font-medium">Step 5.4: Achievement Unlock</div>
                <div className="text-text-secondary">
                  Badge appears, name/description, reward amount, stacks if multiple
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-green-400">✅</div>
              <div className="text-sm">
                <div className="font-medium">Step 5.5: Win Rate Tracking</div>
                <div className="text-text-secondary">
                  Win count, accuracy %, streak, total profit all update immediately
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Win Celebration Components */}
      <ConfettiEffect trigger={showConfetti} duration={3000} />

      {celebrationData && (
        <WinModal
          isOpen={showWinModal}
          onClose={closeWinModal}
          profit={celebrationData.profit}
          marketQuestion={celebrationData.marketQuestion}
          onShare={handleShare}
          autoCloseDuration={5000}
        />
      )}

      <AchievementUnlock
        achievements={newAchievements}
        onComplete={() => console.log('All achievements shown')}
        displayDuration={3000}
      />
    </div>
  )
}
