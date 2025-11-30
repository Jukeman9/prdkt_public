'use client';

import { memo, useMemo, useCallback, useState, useEffect } from 'react';
import Image from 'next/image';
import { DollarSign, Users, Clock, Bookmark, Undo2 } from 'lucide-react';
import { useInView } from 'react-intersection-observer';
import { toast } from '@/components/ui/custom-toast';
import { ClickableAvatar } from '@/components/ui/clickable-avatar';
import { ClickableUsername } from '@/components/ui/clickable-username';
import { CustomBadge } from '@/components/shared/custom-badge';
import { GradientContainer } from '@/components/shared/gradient-container';
import { VideoPlayer } from '@/components/features/video-player';
import { ProgressiveBlur } from '@/components/features/progressive-blur';
import { AnimatedNumber } from '@/components/ui/animated-number';
import type { Market } from '@/lib/types/models';
import { calculatePredictionValues } from '@/lib/utils/odds';
import { formatPercent } from '@/lib/utils/prediction-bar';
import { useLongPress } from '@/lib/hooks/use-long-press';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { useAnimatedStats } from '@/lib/hooks/use-animated-stats';
import { useStore } from '@/lib/store';

interface PredictionCardProps {
  market: Market;
  isActive?: boolean;
  onPredictYes?: () => void;
  onPredictNo?: () => void;
}

function PredictionCardComponent({
  market,
  isActive = true,
  onPredictYes,
  onPredictNo,
}: PredictionCardProps) {
  // Intersection Observer for video autoplay control
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.5,
    triggerOnce: false,
  });

  // State for video playback control
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);

  // State for video error handling
  const [videoError, setVideoError] = useState(false);

  // State for overlay visibility (hide on long press)
  const [isOverlayHidden, setIsOverlayHidden] = useState(false);

  // State for image load tracking (for delayed blur)
  const [imageReady, setImageReady] = useState(false);

  // Reset imageReady when market changes
  useEffect(() => {
    setImageReady(false);
  }, [market.id]);

  // Update shouldPlayVideo based on inView and isActive
  useEffect(() => {
    setShouldPlayVideo(inView && isActive);
  }, [inView, isActive]);

  // Video error handler
  const handleVideoError = useCallback(() => {
    console.error('Video failed to load, falling back to image');
    setVideoError(true);
  }, []);

  // Calculate potential returns using share-based prediction market formulas
  const stakeAmount = 10; // Default stake amount

  // Calculate YES prediction values
  const yesValues = useMemo(
    () => calculatePredictionValues(stakeAmount, market.yesPercent),
    [stakeAmount, market.yesPercent]
  );

  // Calculate NO prediction values
  const noValues = useMemo(
    () => calculatePredictionValues(stakeAmount, market.noPercent),
    [stakeAmount, market.noPercent]
  );

  // Apply 2% platform fee to profits
  const yesProfitAfterFee = useMemo(
    () => (yesValues.profit * 0.98).toFixed(2),
    [yesValues.profit]
  );

  const noProfitAfterFee = useMemo(
    () => (noValues.profit * 0.98).toFixed(2),
    [noValues.profit]
  );

  const yesPayoutAfterFee = useMemo(
    () => (parseFloat(yesProfitAfterFee) + stakeAmount).toFixed(2),
    [yesProfitAfterFee, stakeAmount]
  );

  const noPayoutAfterFee = useMemo(
    () => (parseFloat(noProfitAfterFee) + stakeAmount).toFixed(2),
    [noProfitAfterFee, stakeAmount]
  );

  // CSS custom properties for dynamic bar widths
  const barStyle = useMemo(() => ({
    '--yes-percent': formatPercent(market.yesPercent),
    '--no-percent': formatPercent(100 - market.yesPercent),
  } as React.CSSProperties), [market.yesPercent]);

  // Memoized formatters
  const formatVolume = useCallback((vol: number) => {
    if (vol >= 1000) {
      return `${(vol / 1000).toFixed(1)}K`;
    }
    return vol.toString();
  }, []);

  const formatParticipants = useCallback((count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  }, []);

  // Live countdown timer with adaptive throttling
  const { timeLeft: timeRemaining } = useCountdown({
    endTime: market.endsAt,
  });

  // Animated stats hook for live updating stats
  const { animatedVolume, animatedParticipants } = useAnimatedStats({
    marketId: market.id,
    isActive: isActive,
    initialVolume: market.volume,
    initialParticipants: market.participants,
  });

  const formattedVolume = useMemo(() => formatVolume(animatedVolume), [animatedVolume, formatVolume]);
  const formattedParticipants = useMemo(() => formatParticipants(animatedParticipants), [animatedParticipants, formatParticipants]);

  // Saved markets state
  const { isSaved, saveMarket, unsaveMarket } = useStore();
  const isMarketSaved = isSaved(market.id);

  // Long press handler to hide overlays
  const handleLongPress = useCallback(() => {
    setIsOverlayHidden(true);

    // Haptic feedback (if available)
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  }, []);

  // Release handler to restore overlays
  const handleRelease = useCallback(() => {
    setIsOverlayHidden(false);
  }, []);

  // Use long press hook (500ms threshold)
  const longPressHandlers = useLongPress({
    onLongPress: handleLongPress,
    onRelease: handleRelease,
    threshold: 500,
    preventDefault: false, // Don't prevent default to allow swipes
  });

  // Memoized event handlers
  const handleYesClick = useCallback(() => {
    onPredictYes?.();
  }, [onPredictYes]);

  const handleNoClick = useCallback(() => {
    onPredictNo?.();
  }, [onPredictNo]);

  // Save/bookmark toggle handler
  const handleToggleSave = useCallback(() => {
    if (isMarketSaved) {
      // Unsave market
      unsaveMarket(market.id);

      // Show success toast with undo action
      toast.success('Market unsaved', undefined, {
        label: 'Undo',
        icon: Undo2,
        onClick: () => saveMarket(market.id)
      });
    } else {
      // Save market
      saveMarket(market.id);

      // Show success toast with undo action
      toast.success('Market saved', undefined, {
        label: 'Undo',
        icon: Undo2,
        onClick: () => unsaveMarket(market.id)
      });
    }

    // Haptic feedback (if available)
    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }
  }, [isMarketSaved, market.id, saveMarket, unsaveMarket]);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Media Container - Full viewport with long press and intersection observer */}
      <div
        ref={inViewRef}
        className="relative flex-1 min-h-0 overflow-hidden"
        {...longPressHandlers}
      >
        {/* Background: Video, Image, or Gradient */}
        <div className="absolute inset-0">
          {market.mediaType === 'video' && market.videoUrl && !videoError ? (
            <VideoPlayer
              videoUrl={market.videoUrl}
              posterUrl={market.imageUrl}
              isActive={shouldPlayVideo}
              onError={handleVideoError}
              className="w-full h-full object-cover"
            />
          ) : market.imageUrl ? (
            <Image
              src={market.imageUrl}
              alt={market.question}
              fill
              onLoad={() => setImageReady(true)}
              className={`
                object-cover
                ${imageReady ? 'opacity-100' : 'opacity-0'}
                transition-opacity duration-100 ease-out
              `}
              priority={isActive}
              sizes="100vw"
            />
          ) : (
            <GradientContainer variant="primary" className="w-full h-full">
              <div className="w-full h-full" />
            </GradientContainer>
          )}
        </div>

        {/* Top Gradient for text contrast */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/50 via-black/30 to-transparent" />
        </div>

        {/* Overlay Content */}
        <div className="relative h-full flex flex-col justify-between p-4">
          {/* Top Section - Creator & Metadata */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <ClickableAvatar
                username={market.creatorUsername}
                imageUrl={market.creatorAvatar}
                size="md"
                showRing
              />
              <div>
                <div className="font-bold text-white drop-shadow">
                  <ClickableUsername username={market.creatorUsername} showAtSign={true} className="text-white hover:text-neon-cyan" />
                </div>
                {!isOverlayHidden && (
                  <div className="text-xs text-white/60 transition-opacity duration-300">
                    {timeRemaining} left
                  </div>
                )}
              </div>
            </div>

            {/* Urgency & Hot Badges */}
            {!isOverlayHidden && (
              <div className="flex flex-col gap-2 transition-opacity duration-300">
                {market.isHot && (
                  <CustomBadge variant="hot">🔥 Hot</CustomBadge>
                )}
                {market.isTrending && !market.isHot && (
                  <CustomBadge variant="hot">🚀 Trending</CustomBadge>
                )}
              </div>
            )}
          </div>

          {/* Center Section - Question */}
          <div className="flex-1 flex items-center justify-center px-6">
            {!isOverlayHidden && (
              <h1
                className="font-bold text-white text-center leading-tight transition-opacity duration-300"
                style={{
                  fontSize: 'clamp(1.5rem, 5vw, 3rem)',
                  textShadow: '0 2px 8px rgba(0, 0, 0, 0.8), 0 4px 16px rgba(0, 0, 0, 0.6)'
                }}
              >
                {market.question}
              </h1>
            )}
          </div>

          {/* Bottom Section - Stats & Odds */}
          <div className="relative z-20">
            {!isOverlayHidden && (
              <div className="relative -mx-4 px-4 pt-2 pb-4 space-y-3 transition-opacity duration-300">
                {/* Dark gradient overlay for better text contrast - Extends over ENTIRE bottom section */}
                <div className="absolute inset-0 -bottom-4 bg-gradient-to-b from-transparent from-0% via-black/30 via-10% via-black/80 via-25% to-black to-100% pointer-events-none z-0" />

                {/* Content wrapper with pointer events */}
                <div className="relative z-10 pointer-events-auto space-y-3">
                  {/* Market Stats - Volume, Predictions, Time + Save Button */}
                  <div className="flex flex-nowrap justify-between items-center gap-2">
                    {/* Stats pills - left aligned, nowrap enabled, responsive sizing */}
                    <div className="flex flex-nowrap gap-2 sm:gap-2.5 md:gap-3 min-w-0 overflow-hidden">
                      <div className="bg-background/20 bg-gradient-to-br from-cyan-500/20 to-transparent backdrop-blur-sm px-4 py-2.5 rounded-full flex items-center gap-1 sm:gap-1.5 whitespace-nowrap flex-shrink-0 min-w-0 overflow-hidden">
                        <DollarSign className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 text-white flex-shrink-0" strokeWidth={2.5} />
                        <AnimatedNumber value={formattedVolume} className="text-white text-base sm:text-base font-bold" />
                      </div>
                      <div className="bg-background/20 bg-gradient-to-br from-cyan-500/20 to-transparent backdrop-blur-sm px-4 py-2.5 rounded-full flex items-center gap-1 sm:gap-1.5 whitespace-nowrap flex-shrink-0 min-w-0 overflow-hidden">
                        <Users className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 text-white flex-shrink-0" strokeWidth={2.5} />
                        <AnimatedNumber value={formattedParticipants} className="text-white text-base sm:text-base font-bold" />
                      </div>
                      <div
                        className="bg-background/20 bg-gradient-to-br from-cyan-500/20 to-transparent backdrop-blur-sm px-4 py-2.5 rounded-full flex items-center gap-1 sm:gap-1.5 whitespace-nowrap flex-shrink-0 min-w-0 overflow-hidden"
                        role="timer"
                        aria-live="polite"
                        aria-atomic="true"
                        aria-label={`Market ends in ${timeRemaining}, updates every second`}
                      >
                        <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 text-white flex-shrink-0" strokeWidth={2.5} />
                        <span className="text-white text-base sm:text-base font-bold truncate">{timeRemaining}</span>
                      </div>
                    </div>

                    {/* Save button - right aligned, perfectly centered icon */}
                    <button
                      onClick={handleToggleSave}
                      className="flex-shrink-0 bg-background/20 backdrop-blur-sm w-12 h-12 rounded-full hover:bg-background/40 active:scale-95 transition-all flex items-center justify-center"
                      aria-label={isMarketSaved ? "Remove from saved" : "Save market"}
                    >
                      <Bookmark
                        className={`w-6 h-6 flex-shrink-0 transition-colors ${
                          isMarketSaved
                            ? "text-neon-cyan drop-shadow-glow-cyan"
                            : "text-white/60"
                        }`}
                        strokeWidth={2.5}
                      />
                    </button>
                  </div>

                  {/* Enhanced Odds Display */}
                  <div className="relative">
                    {/* Progressive Blur - ONLY covers odds section (not stats) */}
                    <ProgressiveBlur
                      direction="bottom"
                      intensity="medium"
                      className={`z-0 transition-opacity duration-150 ${imageReady ? 'opacity-100' : 'opacity-0'}`}
                    />
                    {/* Odds content wrapper */}
                    <div className="relative z-10">
                {/* Dual-Color Prediction Bar */}
                {/* Wrapper for glow effect (filter applies BEFORE clipping) */}
                <div className="relative z-10 [filter:drop-shadow(0_0_12px_rgba(var(--shadow-neon-lime)_/_0.25))_drop-shadow(0_0_12px_rgba(var(--shadow-red-bright)_/_0.25))]">
                  <div
                    className="relative z-10 h-5 rounded-full bg-white/10 mb-3 overflow-hidden"
                    style={barStyle}
                    role="progressbar"
                    aria-valuenow={market.yesPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${market.yesPercent}% probability of YES outcome`}
                  >
                    {/* YES bar (green from left with gradient) */}
                    <div
                      className="absolute left-0 top-0 bottom-0 transition-all duration-300 ease-out"
                      style={{
                        width: 'var(--yes-percent)',
                        background: 'linear-gradient(to right, rgba(165,255,47,0.50) 0%, rgba(165,255,47,1.00) 100%)',
                      }}
                      aria-hidden="true"
                    />

                    {/* NO bar (red from right with gradient) */}
                    <div
                      className="absolute right-0 top-0 bottom-0 transition-all duration-300 ease-out"
                      style={{
                        width: 'var(--no-percent)',
                        background: 'linear-gradient(to left, rgba(255,63,63,0.50) 0%, rgba(255,63,63,1.00) 100%)',
                      }}
                      aria-hidden="true"
                    />

                  {/* YES percentage - centered in green section */}
                  <div 
                    className="absolute left-0 top-0 bottom-0 flex items-center justify-center pointer-events-none"
                    style={{ width: 'var(--yes-percent)' }}
                  >
                    <span
                      className="text-sm font-bold text-white whitespace-nowrap"
                      style={{
                        textShadow: '0 0 8px rgba(0,0,0,1), 0 0 16px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 2px 4px rgba(0,0,0,1)'
                      }}
                    >
                      {market.yesPercent}% YES
                    </span>
                  </div>

                  {/* NO percentage - centered in red section */}
                  <div 
                    className="absolute right-0 top-0 bottom-0 flex items-center justify-center pointer-events-none"
                    style={{ width: 'var(--no-percent)' }}
                  >
                    <span
                      className="text-sm font-bold text-white whitespace-nowrap"
                      style={{
                        textShadow: '0 0 8px rgba(0,0,0,1), 0 0 16px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 2px 4px rgba(0,0,0,1)'
                      }}
                    >
                      {100 - market.yesPercent}% NO
                    </span>
                  </div>
                  </div>
                </div>

              {/* Potential Return Header */}
              <div className="relative z-10 text-center mb-3">
                <h3 className="text-base font-bold text-white/90 uppercase tracking-wide">
                  🤑 POTENTIAL RETURN (${stakeAmount} STAKE)
                </h3>
              </div>

              {/* Odds Buttons - 2-Line Layout */}
              <div className="relative z-10 grid grid-cols-2 gap-2">
                {/* YES Button */}
                <button
                  onClick={handleYesClick}
                  className="group relative w-full"
                  aria-label={`Predict YES: potential return $${yesPayoutAfterFee} (includes $${stakeAmount} stake) at ${yesValues.sharePriceDisplay} per share`}
                >
                  <div className="relative py-2 px-3 rounded-xl border-2 border-neon-lime-bright bg-neon-lime-bright/10 shadow-glow-lime-sm hover:bg-neon-lime-bright/20 active:scale-95 hover:shadow-glow-lime-md transition-all duration-200">
                    <div className="flex flex-col items-center gap-1">
                      {/* Line 1: Total payout (stake + profit) */}
                      <div className="flex items-baseline gap-2 justify-center">
                        <span className="text-2xl font-bold text-neon-lime-bright">
                          ${yesPayoutAfterFee}
                        </span>
                      </div>
                      {/* Line 2: YES + Buy for + Price */}
                      <div className="text-xs font-semibold text-white/70">
                        YES • Buy for {yesValues.sharePriceDisplay}
                      </div>
                    </div>
                  </div>
                </button>

                {/* NO Button */}
                <button
                  onClick={handleNoClick}
                  className="group relative w-full"
                  aria-label={`Predict NO: potential return $${noPayoutAfterFee} (includes $${stakeAmount} stake) at ${noValues.sharePriceDisplay} per share`}
                >
                  <div className="relative py-2 px-3 rounded-xl border-2 border-red-bright bg-red-bright/10 shadow-glow-red-sm hover:bg-red-bright/20 active:scale-95 hover:shadow-glow-red-md transition-all duration-200">
                    <div className="flex flex-col items-center gap-1">
                      {/* Line 1: Total payout (stake + profit) */}
                      <div className="flex items-baseline gap-2 justify-center">
                        <span className="text-2xl font-bold text-red-bright">
                          ${noPayoutAfterFee}
                        </span>
                      </div>
                      {/* Line 2: NO + Buy for + Price */}
                      <div className="text-xs font-semibold text-white/70">
                        NO • Buy for {noValues.sharePriceDisplay}
                      </div>
                    </div>
                  </div>
                </button>
              </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}

// Export memoized version with custom comparison
export const PredictionCard = memo(PredictionCardComponent, (prevProps, nextProps) => {
  // Custom comparison for better performance
  // Note: Removed volume and participants comparison since we now use animated values from store
  return (
    prevProps.market.id === nextProps.market.id &&
    prevProps.market.yesPercent === nextProps.market.yesPercent &&
    prevProps.market.noPercent === nextProps.market.noPercent &&
    prevProps.isActive === nextProps.isActive &&
    prevProps.onPredictYes === nextProps.onPredictYes &&
    prevProps.onPredictNo === nextProps.onPredictNo
  );
});

PredictionCard.displayName = 'PredictionCard';
