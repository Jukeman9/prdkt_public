'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, DollarSign, Trophy, Zap, RotateCcw, Play, Pause } from 'lucide-react';
import { useStore } from '@/lib/store';
import { realtimeSimulator } from '@/lib/api/realtime';
import { clearStorage } from '@/lib/store/persistence';
import { Button } from '@/components/ui/button';

/**
 * Demo Controls Component
 *
 * Development-only floating panel for quick testing and debugging
 * Hidden in production builds
 */
export function DemoControls() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showState, setShowState] = useState(false);

  const {
    balance,
    updateBalance,
    unlockAchievement,
    addPrediction,
    updateMarket,
    resetUser,
    markets,
  } = useStore();

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const handleResetAll = () => {
    // Reset store
    resetUser();

    // Clear localStorage
    clearStorage();

    // Stop realtime
    realtimeSimulator.stop();
  };

  const handleAddBalance = () => {
    updateBalance(1000);
  };

  const handleUnlockAllAchievements = () => {
    const achievementIds = [
      'first-prediction',
      'prediction-streak-5',
      'accurate-predictor',
      'profit-100',
      'market-creator',
      'social-butterfly',
      'early-adopter',
      'whale',
    ];

    achievementIds.forEach((id) => {
      unlockAchievement(id);
    });
  };

  const handleSimulateWin = () => {
    // Find first active prediction or create one
    const marketId = markets[0]?.id || 'market-1';

    const prediction = {
      id: `pred-${Date.now()}`,
      userId: 'demo-user',
      marketId,
      position: 'YES' as const,
      stake: 50,
      potentialProfit: 75,
      settled: true,
      profit: 75,
      createdAt: new Date(),
    };

    addPrediction(prediction);
    updateBalance(75); // Add profit
  };

  const handleSimulateLoss = () => {
    const marketId = markets[0]?.id || 'market-1';

    const prediction = {
      id: `pred-${Date.now()}`,
      userId: 'demo-user',
      marketId,
      position: 'NO' as const,
      stake: 25,
      potentialProfit: 0,
      settled: true,
      profit: -25,
      createdAt: new Date(),
    };

    addPrediction(prediction);
    // Balance already deducted when prediction placed
  };

  const handleTriggerResolution = () => {
    if (markets.length > 0) {
      const marketId = markets[0].id;

      updateMarket(marketId, {
        resolvedAt: new Date(),
        resolution: Math.random() > 0.5 ? 'YES' : 'NO',
      });
    }
  };

  const handleToggleRealtime = () => {
    if (realtimeSimulator.active) {
      realtimeSimulator.stop();
    } else {
      realtimeSimulator.start();
    }
  };

  const storeState = useStore.getState();

  return (
    <div className="fixed bottom-24 left-4 z-50 flex flex-col gap-2">
      {/* Expand/Collapse Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-12 h-12 rounded-full bg-gradient-to-r from-neon-cyan to-neon-blue text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        aria-label="Toggle demo controls"
      >
        {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
      </button>

      {/* Controls Panel */}
      {isExpanded && (
        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xl min-w-[280px] space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-neon-cyan">Demo Controls</h3>
            <span className="text-xs text-text-tertiary">DEV ONLY</span>
          </div>

          {/* Current Balance Display */}
          <div className="bg-surface-raised rounded-lg p-3 border border-neon-cyan/20">
            <div className="text-xs text-text-secondary">Current Balance</div>
            <div className="text-xl font-bold text-neon-lime">${balance.toFixed(2)}</div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Button
              onClick={handleAddBalance}
              className="w-full bg-neon-lime/20 hover:bg-neon-lime/30 text-neon-lime border border-neon-lime/30"
              size="sm"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Add $1000
            </Button>

            <Button
              onClick={handleUnlockAllAchievements}
              className="w-full bg-neon-purple/20 hover:bg-neon-purple/30 text-neon-purple border border-neon-purple/30"
              size="sm"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Unlock All Achievements
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={handleSimulateWin}
                className="bg-success/20 hover:bg-success/30 text-success border border-success/30"
                size="sm"
              >
                <Zap className="w-4 h-4 mr-1" />
                Win
              </Button>

              <Button
                onClick={handleSimulateLoss}
                className="bg-danger/20 hover:bg-danger/30 text-danger border border-danger/30"
                size="sm"
              >
                <Zap className="w-4 h-4 mr-1" />
                Loss
              </Button>
            </div>

            <Button
              onClick={handleTriggerResolution}
              className="w-full bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/30"
              size="sm"
            >
              Resolve Market
            </Button>

            <Button
              onClick={handleToggleRealtime}
              className="w-full bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/30"
              size="sm"
            >
              {realtimeSimulator.active ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause Real-time
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Real-time
                </>
              )}
            </Button>

            <Button
              onClick={handleResetAll}
              variant="destructive"
              className="w-full"
              size="sm"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset All Data
            </Button>
          </div>

          {/* State Viewer Toggle */}
          <div className="pt-3 border-t border-border">
            <button
              onClick={() => setShowState(!showState)}
              className="text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              {showState ? 'Hide' : 'Show'} Store State
            </button>
          </div>

          {/* State Display */}
          {showState && (
            <div className="mt-2 bg-black/50 rounded-lg p-3 max-h-96 overflow-y-auto">
              <pre className="text-[10px] text-text-secondary font-mono">
                {JSON.stringify(
                  {
                    user: {
                      id: storeState.id,
                      username: storeState.username,
                      balance: storeState.balance,
                      totalPredictions: storeState.totalPredictions,
                      accuracy: storeState.accuracy,
                      streak: storeState.streak,
                      totalProfit: storeState.totalProfit,
                    },
                    markets: {
                      total: storeState.markets.length,
                      filtered: storeState.filteredMarkets.length,
                    },
                    predictions: {
                      active: storeState.activePredictions.length,
                      history: storeState.predictionHistory.length,
                    },
                    ui: {
                      modals: storeState.modalStack.length,
                    },
                    realtime: {
                      active: realtimeSimulator.active,
                      subscriptions: realtimeSimulator.getTotalSubscriptions(),
                    },
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
