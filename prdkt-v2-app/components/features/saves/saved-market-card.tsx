'use client';

import { useState, useCallback } from 'react';
import { Market } from '@/lib/types/models';
import { motion } from 'framer-motion';
import { Bookmark, TrendingUp, Users, Clock, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PredictionModal } from '@/components/features/prediction-modal';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { usePrediction } from '@/lib/hooks/use-prediction';

interface SavedMarketCardProps {
  market: Market;
  onUnsave: (marketId: string) => void;
  showUnsaveButton?: boolean;
  onOpenPrediction?: (market: Market, position: 'YES' | 'NO') => void;
}

/**
 * Mobile-optimized saved market card component
 * Compact design for browsing saved predictions
 */
export function SavedMarketCard({ market, onUnsave, showUnsaveButton = true, onOpenPrediction }: SavedMarketCardProps) {
  const router = useRouter();
  const {
    isModalOpen,
    selectedMarket,
    selectedPosition,
    balance,
    openPredictionModal,
    closePredictionModal,
    placePrediction,
  } = usePrediction();

  const isEnded = new Date(market.endsAt) <= new Date();

  // Format volume like feed card (K/M abbreviations, NO $ prefix - icon shows it)
  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(1)}M`;
    if (vol >= 1_000) return `${(vol / 1_000).toFixed(1)}K`;
    return vol.toString();
  };

  // Format participants like feed card (K/M abbreviations)
  const formatParticipants = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  };

  // Live countdown timer with adaptive throttling
  const { timeLeft: timeText } = useCountdown({
    endTime: market.endsAt,
  });

  const handleCardClick = () => {
    // Navigate to feed with market ID in URL
    // Feed page will find the correct card index from its markets array
    router.push(`/feed?marketId=${market.id}`);
  };

  const handleUnsaveClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    onUnsave(market.id);
  };

  const handleYesClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (isEnded) {
      return;
    }
    // If parent provides prediction handler, use it; otherwise use internal
    if (onOpenPrediction) {
      onOpenPrediction(market, 'YES');
    } else {
      openPredictionModal(market, 'YES');
    }
  }, [isEnded, market, openPredictionModal, onOpenPrediction]);

  const handleNoClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (isEnded) {
      return;
    }
    // If parent provides prediction handler, use it; otherwise use internal
    if (onOpenPrediction) {
      onOpenPrediction(market, 'NO');
    } else {
      openPredictionModal(market, 'NO');
    }
  }, [isEnded, market, openPredictionModal, onOpenPrediction]);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -100 }}
        className="bg-surface-raised border border-border-default rounded-xl overflow-hidden cursor-pointer"
        onClick={handleCardClick}
      >
        {/* Top: Image Container (40% height) */}
        <div className="relative h-32 bg-gradient-to-br from-surface-hover to-surface-raised">
          {market.imageUrl ? (
            <img
              src={market.imageUrl}
              alt={market.question}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-tertiary">
              <TrendingUp className="w-12 h-12" />
            </div>
          )}

          {/* Unsave button - top right - FIXED: centered icon in circle */}
          {showUnsaveButton && (
            <button
              onClick={handleUnsaveClick}
              className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-colors flex items-center justify-center"
              aria-label="Remove from saved"
            >
              <Bookmark className="w-5 h-5 fill-neon-cyan text-neon-cyan" />
            </button>
          )}

          {/* Status badge - top left */}
          {isEnded && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-surface-raised/90 backdrop-blur-sm rounded-full text-xs font-medium text-text-tertiary">
              ENDED
            </div>
          )}
        </div>

        {/* Bottom: Info Container (60% height) */}
        <div className="px-3 pt-3 pb-2 space-y-1.5">
          {/* Question - 2 lines max */}
          <h3 className="text-sm font-bold line-clamp-2 leading-tight">
            {market.question}
          </h3>

          {/* Market stats row - FIXED: prevent wrap on 320px viewport, responsive sizing */}
          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 md:gap-2.5 text-xs sm:text-sm font-semibold">
            <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0 min-w-0 overflow-hidden">
              <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4.5 md:h-4.5 text-white flex-shrink-0" strokeWidth={2.5} />
              <span className="text-text-secondary truncate text-sm font-bold">{formatVolume(market.volume)}</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0 min-w-0 overflow-hidden">
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4.5 md:h-4.5 text-white flex-shrink-0" strokeWidth={2.5} />
              <span className="text-text-secondary truncate text-sm font-bold">{formatParticipants(market.participants)}</span>
            </div>
            <div
              className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0 min-w-0 overflow-hidden"
              role="timer"
              aria-live="polite"
              aria-atomic="true"
              aria-label={`Market ends in ${timeText}, updates every second`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4.5 md:h-4.5 text-white flex-shrink-0" strokeWidth={2.5} />
              <span className="text-text-secondary truncate text-sm font-bold">{timeText}</span>
            </div>
          </div>

          {/* YES/NO Buttons - Use feed card colors and open prediction modal */}
          <div className="flex gap-2">
            <button
              onClick={handleYesClick}
              disabled={isEnded}
              className={`flex-1 bg-neon-lime-bright/10 border border-neon-lime-bright/50 rounded-lg px-2 py-1.5 text-center hover:bg-neon-lime-bright/20 active:scale-95 transition-all ${
                isEnded ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <div className="text-xs font-black text-white mb-0.5">YES</div>
              <div className="text-sm font-black text-neon-lime-bright">
                {market.yesPercent}%
              </div>
            </button>
            <button
              onClick={handleNoClick}
              disabled={isEnded}
              className={`flex-1 bg-red-bright/10 border border-red-bright/50 rounded-lg px-2 py-1.5 text-center hover:bg-red-bright/20 active:scale-95 transition-all ${
                isEnded ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <div className="text-xs font-black text-white mb-0.5">NO</div>
              <div className="text-sm font-black text-red-bright">
                {market.noPercent}%
              </div>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Prediction Modal - only render if parent doesn't provide handler */}
      {!onOpenPrediction && selectedMarket && (
        <PredictionModal
          isOpen={isModalOpen}
          onClose={closePredictionModal}
          market={selectedMarket}
          position={selectedPosition}
          userBalance={balance}
          onConfirm={placePrediction}
        />
      )}
    </>
  );
}
