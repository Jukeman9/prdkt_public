'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { CardStack } from '@/components/features/card-stack';
import { CardStackSkeleton } from '@/components/features/prediction-card/card-skeleton';
import { PredictionModal } from '@/components/features/prediction-modal';
import { BalanceDisplay } from '@/components/features/balance-display';
import { GestureTutorial } from '@/components/shared/gesture-tutorial';
import { fetchMarkets } from '@/lib/api/mock/client';
import { usePrediction } from '@/lib/hooks/use-prediction';
import { useTutorial } from '@/hooks/use-tutorial';
import type { Market } from '@/lib/types/models';

// Wrapper component with Suspense for useSearchParams
export default function FeedPageWrapper() {
  return (
    <Suspense fallback={<CardStackSkeleton />}>
      <FeedPage />
    </Suspense>
  );
}

// Main feed page component
function FeedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketIdFromUrl = searchParams.get('marketId');

  const [markets, setMarkets] = useState<Market[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stackKey, setStackKey] = useState(0);

  const {
    isModalOpen,
    selectedMarket,
    selectedPosition,
    balance,
    openPredictionModal,
    closePredictionModal,
    placePrediction,
  } = usePrediction();

  // Tutorial state (mobile-only, first-login)
  const { showTutorial, dismissTutorial } = useTutorial();

  /**
   * Calculate initial card index based on URL marketId
   * Handles edge cases: missing market, empty array, no URL param
   */
  const getInitialIndex = (
    markets: Market[],
    marketId: string | null
  ): number => {
    // No market ID in URL = start at first card
    if (!marketId) return 0;

    // Empty markets array = default to 0
    if (markets.length === 0) return 0;

    // Find market by ID in current markets array
    const foundIndex = markets.findIndex((m) => m.id === marketId);

    if (foundIndex === -1) {
      // Market not found - could be expired, deleted, or filtered out
      return 0;
    }

    // Found! Return its index in current array
    return foundIndex;
  };

  // Load markets
  useEffect(() => {
    const loadMarkets = async () => {
      setIsLoading(true);
      try {
        const data = await fetchMarkets();
        setMarkets(data);
      } catch (error) {
        console.error('Failed to load markets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMarkets();
  }, []);

  const handleRefresh = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const data = await fetchMarkets();
      setMarkets(data);
      setStackKey(prev => prev + 1); // Force re-mount with first card
    } catch (error) {
      console.error('Failed to refresh markets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle horizontal swipe left - navigate to creator profile
  const handleProfileView = (username: string) => {
    // Navigate to profile page
    router.push(`/profile/${username}`);
  };

  // Handle horizontal swipe right - open comment section
  const handleCommentsOpen = (_marketId: string) => {
    // TODO: Implement comments modal/drawer
  };

  if (isLoading) {
    return (
      <AppShell>
        <CardStackSkeleton />
      </AppShell>
    );
  }

  // Show empty state if no markets available
  if (!isLoading && markets.length === 0) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center h-full p-4">
          <div className="text-center space-y-4">
            <p className="text-white/60 text-lg">No markets available</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-neon-cyan text-black rounded-lg font-semibold hover:bg-neon-cyan/90 transition-colors"
            >
              Refresh Feed
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Extract header into variable
  const header = (
    <div className="flex items-center justify-between px-4 py-3 bg-background/95 backdrop-blur-sm">
      <h1 className="text-xl font-bold text-gradient">PRDKT</h1>
      <BalanceDisplay />
    </div>
  );

  return (
    <AppShell header={header}>
      {/* CardStack is now the only child - AppShell handles layout */}
      <CardStack
        key={stackKey}
        initialIndex={getInitialIndex(markets, marketIdFromUrl)}
        markets={markets}
        onRefresh={handleRefresh}
        onPredictYes={openPredictionModal}
        onPredictNo={openPredictionModal}
        onProfileView={handleProfileView}
        onCommentsOpen={handleCommentsOpen}
      />

      {/* Prediction Modal - stays here, will use portal */}
      {selectedMarket && (
        <PredictionModal
          isOpen={isModalOpen}
          onClose={closePredictionModal}
          market={selectedMarket}
          position={selectedPosition}
          userBalance={balance}
          onConfirm={placePrediction}
        />
      )}

      {/* Tutorial - mobile only, first-login */}
      <GestureTutorial show={showTutorial} onDismiss={dismissTutorial} />
    </AppShell>
  );
}
