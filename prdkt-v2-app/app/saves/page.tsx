'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { BalanceDisplay } from '@/components/features/balance-display';
import { SavedMarketCard } from '@/components/features/saves/saved-market-card';
import { SavedMarketCardSkeleton } from '@/components/ui/skeletons/saved-market-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { PrdktTabs } from '@/components/ui/prdkt-tabs';
import { useStore } from '@/lib/store';
import { fetchMarkets } from '@/lib/api/mock/client';
import { BookmarkX, Undo2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '@/components/ui/custom-toast';

export default function SavesPage() {
  const router = useRouter();
  const {
    savedMarketIds,
    savedMarkets,
    savedMarketsFilter,
    setSavedMarkets,
    setSavedMarketsFilter,
    getFilteredSavedMarkets,
    unsaveMarket,
    saveMarket,
    isSaved,
  } = useStore();

  const [isLoading, setIsLoading] = useState(true);
  const [hasShownEmptyToast, setHasShownEmptyToast] = useState(false);

  // Calculate before use
  const hasSavedMarkets = savedMarketIds.size > 0;
  const filteredMarkets = getFilteredSavedMarkets();

  // Load saved markets on mount
  useEffect(() => {
    const loadSavedMarkets = async () => {
      try {
        setIsLoading(true);

        // Fetch all markets
        const allMarkets = await fetchMarkets();

        // Filter to only saved markets
        const saved = allMarkets.filter((market) =>
          savedMarketIds.has(market.id)
        );

        setSavedMarkets(saved);
      } catch (error) {
        console.error('Failed to load saved markets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedMarkets();
  }, [savedMarketIds, setSavedMarkets]);

  // Show info toast when no saved markets (once per session)
  useEffect(() => {
    if (!isLoading && !hasSavedMarkets && !hasShownEmptyToast) {
      toast.info('Save market first to see it here');
      setHasShownEmptyToast(true);
    }
  }, [isLoading, hasSavedMarkets, hasShownEmptyToast]);

  const handleUnsave = (marketId: string) => {
    // Optimistic update (instant UI feedback)
    unsaveMarket(marketId);

    // Show success toast with undo action
    toast.success('Market unsaved', undefined, {
      label: 'Undo',
      icon: Undo2,
      onClick: () => saveMarket(marketId)
    });
  };

  const handleFilterChange = (filter: 'all' | 'active' | 'resolved') => {
    setSavedMarketsFilter(filter);
  };

  // Header with balance display
  const header = (
    <div className="flex items-center justify-between px-4 py-3">
      <h1 className="text-xl font-bold text-neon-cyan">PRDKT</h1>
      <BalanceDisplay />
    </div>
  );

  return (
    <AppShell header={header}>
      <div className="p-4 pb-24">
        {/* Page Title */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold mb-1">Saved</h1>
          <p className="text-sm text-text-secondary">
            Markets you&apos;ve bookmarked for later
          </p>
        </div>

        {/* Filter tabs */}
        {hasSavedMarkets && (
          <PrdktTabs
            tabs={[
              {
                value: 'all',
                label: `All (${savedMarkets.length})`
              },
              {
                value: 'active',
                label: `Active (${savedMarkets.filter((m) => new Date(m.endsAt) > new Date()).length})`
              },
              {
                value: 'resolved',
                label: `Ended (${savedMarkets.filter((m) => new Date(m.endsAt) <= new Date()).length})`
              }
            ]}
            value={savedMarketsFilter}
            onValueChange={handleFilterChange}
            className="mb-4"
          />
        )}

        {/* Loading state */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-3">
            <SavedMarketCardSkeleton />
            <SavedMarketCardSkeleton />
            <SavedMarketCardSkeleton />
            <SavedMarketCardSkeleton />
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !hasSavedMarkets && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <EmptyState
              icon={BookmarkX}
              title="No predictions saved yet"
              description="Bookmark predictions to revisit them later"
              action={
                <Button
                  variant="gradient"
                  onClick={() => router.push('/feed')}
                >
                  Browse Markets
                </Button>
              }
            />
          </motion.div>
        )}

        {/* Markets grid */}
        {!isLoading && hasSavedMarkets && filteredMarkets.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredMarkets.map((market) => (
                <SavedMarketCard
                  key={market.id}
                  market={market}
                  onUnsave={handleUnsave}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Empty filter state */}
        {!isLoading &&
          hasSavedMarkets &&
          filteredMarkets.length === 0 &&
          savedMarketsFilter !== 'all' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <p className="text-text-secondary">
                No {savedMarketsFilter} markets saved
              </p>
            </motion.div>
          )}
      </div>
    </AppShell>
  );
}
