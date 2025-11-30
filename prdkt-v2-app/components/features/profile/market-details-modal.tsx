'use client';

import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SavedMarketCard } from '@/components/features/saves/saved-market-card';
import { useStore } from '@/lib/store';
import type { Market } from '@/lib/types/models';

interface MarketDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  market: Market | null;
  onOpenPrediction: (market: Market, position: 'YES' | 'NO') => void;
}

/**
 * Market Details Modal for Profile Page
 *
 * Shows SavedMarketCard in a Dialog modal with full functionality:
 * - YES/NO prediction buttons
 * - Click to navigate to feed
 * - No unsave button (since viewing from profile predictions, not saves page)
 */
export function MarketDetailsModal({
  isOpen,
  onClose,
  market,
  onOpenPrediction,
}: MarketDetailsModalProps) {
  const { setNavigationVisible, unsaveMarket } = useStore();

  // Control navigation visibility when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setNavigationVisible(false);
    } else {
      setNavigationVisible(true);
    }
  }, [isOpen, setNavigationVisible]);

  const handleUnsave = (marketId: string) => {
    unsaveMarket(marketId);
    // Keep modal open after unsave (user can see the change)
  };

  if (!market) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="w-full max-w-[430px] mx-auto h-auto max-h-[75vh] overflow-y-auto rounded-2xl bg-surface-raised border-border-default"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-black text-white">Market Details</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <SavedMarketCard
            market={market}
            onUnsave={handleUnsave}
            showUnsaveButton={false}
            onOpenPrediction={onOpenPrediction}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
