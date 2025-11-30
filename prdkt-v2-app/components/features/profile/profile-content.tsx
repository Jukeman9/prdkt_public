'use client';

import { useRouter } from 'next/navigation';
import { UserAvatar } from '@/components/features/user-avatar';
import { StatsCard } from '@/components/features/profile/stats-card';
import { PredictionListItem } from '@/components/features/profile/prediction-list-item';
import { MarketDetailsModal } from '@/components/features/profile/market-details-modal';
import { AchievementDetailModal } from '@/components/features/profile/achievement-detail-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { PrdktTabs } from '@/components/ui/prdkt-tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { getAllAchievements, type Achievement } from '@/lib/utils/achievements';
import { useMemo, useState, useEffect } from 'react';
import { mockMarkets, mockHistoricalMarkets } from '@/lib/api/mock/data';
import { TrendingUp, History, Lock } from 'lucide-react';
import { PredictionListItemSkeleton } from '@/components/ui/skeletons/prediction-list-item';
import { cn } from '@/lib/utils';
import type { Market, Prediction } from '@/lib/types/models';
import { PredictionModal } from '@/components/features/prediction-modal';
import { usePrediction } from '@/lib/hooks/use-prediction';
import { useStore } from '@/lib/store';
import { toast } from '@/components/ui/custom-toast';

interface ProfileContentProps {
  username: string;
  avatar?: string;
  bio?: string;
  balance?: number;
  accuracy: number;
  streak: number;
  correctPredictions: number;
  unlockedAchievements: string[];
  predictionHistory: Prediction[];
  showBalance?: boolean;
  isOwnProfile?: boolean;
}

export function ProfileContent({
  username,
  avatar,
  bio,
  balance = 0,
  accuracy,
  streak,
  correctPredictions,
  unlockedAchievements,
  predictionHistory,
  showBalance = false,
  isOwnProfile = false,
}: ProfileContentProps) {
  const router = useRouter();
  // Loading state for predictions (simulates API call)
  const [isLoading, setIsLoading] = useState(true);
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [showAllActive, setShowAllActive] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  // Market details modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);

  // Achievement detail modal state
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState(false);

  // Get total profit from store for progress calculations
  const totalProfit = useStore((state) => state.totalProfit);

  // Prediction modal state (managed at page level)
  const {
    isModalOpen: isPredictionModalOpen,
    selectedMarket: predictionMarket,
    selectedPosition,
    balance: userBalance,
    openPredictionModal,
    closePredictionModal,
    placePrediction,
  } = usePrediction();

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Get all achievements with unlock status
  const achievements = useMemo(() => {
    return getAllAchievements(unlockedAchievements);
  }, [unlockedAchievements]);

  // Combine active and historical markets for lookup
  const allMarkets = useMemo(() => {
    return [...mockMarkets, ...mockHistoricalMarkets];
  }, []);

  // Get active predictions (from history where market hasn't ended)
  // Sorted by market end date - closest to current date first (ending soonest)
  const activePredictions = useMemo(() => {
    const now = new Date();
    const active = predictionHistory.filter(pred => {
      const market = allMarkets.find(m => m.id === pred.marketId);
      return market && new Date(market.endsAt) > now;
    });

    // Sort by end date ascending (soonest first)
    return active.sort((a, b) => {
      const marketA = allMarkets.find(m => m.id === a.marketId);
      const marketB = allMarkets.find(m => m.id === b.marketId);
      if (!marketA || !marketB) return 0;
      return new Date(marketA.endsAt).getTime() - new Date(marketB.endsAt).getTime();
    });
  }, [predictionHistory, allMarkets]);

  // Get completed predictions
  // Sorted by market end date - most recently ended first (descending)
  const completedPredictions = useMemo(() => {
    const now = new Date();
    const completed = predictionHistory.filter(pred => {
      const market = allMarkets.find(m => m.id === pred.marketId);
      return market && new Date(market.endsAt) <= now;
    });

    // Sort by end date descending (most recently ended first)
    return completed.sort((a, b) => {
      const marketA = allMarkets.find(m => m.id === a.marketId);
      const marketB = allMarkets.find(m => m.id === b.marketId);
      if (!marketA || !marketB) return 0;
      return new Date(marketB.endsAt).getTime() - new Date(marketA.endsAt).getTime();
    });
  }, [predictionHistory, allMarkets]);

  // Paginated predictions - show first 15 or all based on state
  const displayedActivePredictions = useMemo(() => {
    return showAllActive ? activePredictions : activePredictions.slice(0, 15);
  }, [activePredictions, showAllActive]);

  const displayedCompletedPredictions = useMemo(() => {
    return showAllHistory ? completedPredictions : completedPredictions.slice(0, 15);
  }, [completedPredictions, showAllHistory]);

  // Modal handlers
  const handleOpenModal = (market: Market) => {
    setSelectedMarket(market);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedMarket(null), 300); // Clear after animation
  };

  // Wrapper to close details modal before opening prediction modal
  const handleOpenPredictionFromModal = (market: Market, position: 'YES' | 'NO') => {
    handleCloseModal(); // Close MarketDetailsModal first
    openPredictionModal(market, position); // Then open PredictionModal
  };

  // Achievement modal handlers
  const handleAchievementClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setIsAchievementModalOpen(true);
  };

  const handleCloseAchievementModal = () => {
    setIsAchievementModalOpen(false);
    setTimeout(() => setSelectedAchievement(null), 300); // Clear after animation
  };

  // Demo mode handlers for Deposit/Withdraw
  const handleDeposit = () => {
    toast.success('this won\'t work, you are in demo mode 🤙');
  };

  const handleWithdraw = () => {
    toast.success('this won\'t work, you are in demo mode 🤙');
  };

  // Tab change handler - reset pagination when switching tabs
  const handleTabChange = (newTab: 'active' | 'history') => {
    setActiveTab(newTab);
    setShowAllActive(false);
    setShowAllHistory(false);
  };

  // Toggle functions for Load More/Show Less
  const toggleShowAllActive = () => {
    setShowAllActive(prev => !prev);
  };

  const toggleShowAllHistory = () => {
    setShowAllHistory(prev => !prev);
  };

  return (
    <>
      <div className="min-h-screen">
        {/* Profile Header */}
        <div className="p-4 pt-6">
          <div className="grid grid-cols-[auto_1fr] gap-4 items-center mb-6">
            <UserAvatar
              username={username}
              imageUrl={avatar}
              size="lg"
              variant="gradient-glow"
            />
            <div className="flex flex-col gap-1">
              <h1 className="text-xl font-black tracking-tight">@{username}</h1>
              {bio && <p className="text-sm text-text-secondary">{bio}</p>}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 grid grid-cols-3 gap-6 mb-6">
          <StatsCard value={`${accuracy}%`} label="Accuracy" />
          <StatsCard value={correctPredictions} label="Called Right" />
          <StatsCard value={streak} label="Streak" />
        </div>

        {/* Achievements Section */}
        <div className="px-4 mb-4">
          <h2 className="text-lg font-bold text-white mb-3">Achievements</h2>
          <div className="grid grid-cols-4 gap-2">
            {achievements.slice(0, 4).map((achievement) => (
              <div
                key={achievement.id}
                onClick={() => handleAchievementClick(achievement)}
                className={cn(
                  'relative aspect-square rounded-xl flex flex-col items-center justify-center p-1.5 cursor-pointer',
                  achievement.unlocked
                    ? [
                        'bg-gradient-to-r from-neon-cyan/60 to-neon-purple/40',
                        'border-2',
                        'border-transparent',
                        'bg-clip-padding',
                        'before:absolute before:inset-0 before:-z-10 before:rounded-xl before:p-[2px]',
                        'before:bg-gradient-to-r before:from-neon-cyan before:to-neon-purple',
                        'before:content-[""]',
                        'shadow-[0_0_30px_rgba(var(--shadow-neon-purple)_/_0.5),0_0_30px_rgba(var(--shadow-neon-cyan)_/_0.3)]',
                        'hover:shadow-[0_0_40px_rgba(var(--shadow-neon-purple)_/_0.6),0_0_40px_rgba(var(--shadow-neon-cyan)_/_0.4)]',
                        'transition-all duration-150',
                        'active:scale-95'
                      ].join(' ')
                    : 'bg-surface-raised opacity-40 border border-border-default hover:opacity-60 active:scale-95 transition-all'
                )}
              >
                <div className="relative text-4xl mb-1">
                  {achievement.icon}
                  {!achievement.unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-raised/60 rounded-lg backdrop-blur-[2px]">
                      <Lock className="w-8 h-8 text-white drop-shadow-glow-white" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <div className="text-xs text-center leading-tight font-semibold drop-shadow-text-strong">{achievement.name}</div>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Dialog open={showAllAchievements} onOpenChange={setShowAllAchievements}>
              <DialogTrigger asChild>
                <button className="w-full py-3 px-6 rounded-full bg-surface text-white font-semibold text-sm hover:bg-surface-light transition-colors">
                  Show All
                </button>
              </DialogTrigger>
              <DialogContent
                className="w-[80%] mx-auto h-auto max-h-[75vh] overflow-y-auto rounded-2xl bg-surface-raised border-border-default"
                onOpenAutoFocus={(e) => e.preventDefault()}
              >
                <DialogHeader>
                  <DialogTitle className="text-xl font-black text-white">All Achievements</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      onClick={() => {
                        setShowAllAchievements(false);
                        handleAchievementClick(achievement);
                      }}
                      className={cn(
                        'relative aspect-square rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer',
                        achievement.unlocked
                          ? [
                              'bg-gradient-to-r from-neon-cyan/60 to-neon-purple/40',
                              'border-2',
                              'border-transparent',
                              'bg-clip-padding',
                              'before:absolute before:inset-0 before:-z-10 before:rounded-xl before:p-[2px]',
                              'before:bg-gradient-to-r before:from-neon-cyan before:to-neon-purple',
                              'before:content-[""]',
                              'shadow-[0_0_30px_rgba(var(--shadow-neon-purple)_/_0.5),0_0_30px_rgba(var(--shadow-neon-cyan)_/_0.3)]',
                              'hover:shadow-[0_0_40px_rgba(var(--shadow-neon-purple)_/_0.6),0_0_40px_rgba(var(--shadow-neon-cyan)_/_0.4)]',
                              'transition-all duration-150',
                              'active:scale-95'
                            ].join(' ')
                          : 'bg-surface-raised opacity-40 border border-border-default hover:opacity-60 active:scale-95 transition-all'
                      )}
                    >
                      <div className="relative text-5xl mb-2">
                        {achievement.icon}
                        {!achievement.unlocked && (
                          <div className="absolute inset-0 flex items-center justify-center bg-surface-raised/60 rounded-lg backdrop-blur-[2px]">
                            <Lock className="w-10 h-10 text-white drop-shadow-glow-white" strokeWidth={3} />
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-center leading-tight font-semibold drop-shadow-text-strong">{achievement.name}</div>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Balance Card (only shown if showBalance is true) */}
        {showBalance && (
          <div className="p-4">
            <div className="bg-surface-raised rounded-2xl p-4 border border-border-default">
              <div className="text-center">
                <div className="text-sm font-semibold text-text-secondary mb-1">Balance</div>
                <div className="text-4xl font-black bg-gradient-to-r from-neon-purple to-neon-cyan bg-clip-text text-transparent">${balance.toFixed(2)}</div>
              </div>
              <div className="mt-3 pt-3 border-t border-border-default grid grid-cols-2 gap-3">
                <button
                  onClick={handleDeposit}
                  className="py-3 px-6 rounded-full bg-surface text-white font-semibold text-sm hover:bg-surface-light transition-colors"
                >
                  Deposit
                </button>
                <button
                  onClick={handleWithdraw}
                  className="py-3 px-6 rounded-full bg-surface text-white font-semibold text-sm hover:bg-surface-light transition-colors"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs: Active Predictions | History */}
        <div className="px-4">
          <PrdktTabs
            tabs={[
              { value: 'active', label: 'Active' },
              { value: 'history', label: 'History' }
            ]}
            value={activeTab}
            onValueChange={handleTabChange}
            className="mb-4"
          />

          {/* Content (conditional rendering based on activeTab) */}
          {activeTab === 'active' ? (
            <>
              <div className="space-y-3">
                {isLoading ? (
                  <>
                    <PredictionListItemSkeleton />
                    <PredictionListItemSkeleton />
                    <PredictionListItemSkeleton />
                  </>
                ) : activePredictions.length === 0 ? (
                  <EmptyState
                    icon={TrendingUp}
                    title="No active predictions"
                    description="Start predicting to see your stats here"
                    action={
                      <Button
                        variant="gradient"
                        onClick={() => router.push('/feed')}
                      >
                        Browse Markets
                      </Button>
                    }
                  />
                ) : (
                  displayedActivePredictions.map((prediction) => {
                    const market = allMarkets.find(m => m.id === prediction.marketId);
                    if (!market) return null;
                    return (
                      <PredictionListItem
                        key={prediction.id}
                        prediction={prediction}
                        market={market}
                        onClick={() => handleOpenModal(market)}
                        showProfit={false}
                      />
                    );
                  })
                )}
              </div>

              {/* Load More / Show Less Button for Active Tab */}
              {!isLoading && activePredictions.length > 15 && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={toggleShowAllActive}
                  >
                    {showAllActive ? 'Show Less' : 'Load More'}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-3">
                {isLoading ? (
                  <>
                    <PredictionListItemSkeleton />
                    <PredictionListItemSkeleton />
                    <PredictionListItemSkeleton />
                  </>
                ) : completedPredictions.length === 0 ? (
                  <EmptyState
                    icon={History}
                    title="No completed predictions yet"
                    description="Your prediction history will appear here once markets close"
                  />
                ) : (
                  displayedCompletedPredictions.map((prediction) => {
                    const market = allMarkets.find(m => m.id === prediction.marketId);
                    if (!market) return null;
                    return (
                      <PredictionListItem
                        key={prediction.id}
                        prediction={prediction}
                        market={market}
                        showProfit={true}
                      />
                    );
                  })
                )}
              </div>

              {/* Load More / Show Less Button for History Tab */}
              {!isLoading && completedPredictions.length > 15 && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={toggleShowAllHistory}
                  >
                    {showAllHistory ? 'Show Less' : 'Load More'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Market Details Modal */}
      <MarketDetailsModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        market={selectedMarket}
        onOpenPrediction={handleOpenPredictionFromModal}
      />

      {/* Prediction Modal (managed at component level) */}
      {predictionMarket && (
        <PredictionModal
          isOpen={isPredictionModalOpen}
          onClose={closePredictionModal}
          market={predictionMarket}
          position={selectedPosition}
          userBalance={userBalance}
          onConfirm={placePrediction}
        />
      )}

      {/* Achievement Detail Modal */}
      <AchievementDetailModal
        achievement={selectedAchievement}
        isOpen={isAchievementModalOpen}
        onClose={handleCloseAchievementModal}
        userStats={{
          correctPredictions,
          streak,
          accuracy,
          totalProfit,
          totalPredictions: predictionHistory.length,
        }}
        predictionHistory={predictionHistory}
        isOwnProfile={isOwnProfile}
      />
    </>
  );
}
