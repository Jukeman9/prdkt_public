/**
 * Card Stack Component - TikTok-style vertical swiper
 *
 * Implementation based on proven TikTok-style swiper pattern
 * Source: https://blog.peng37.com/a-react-component-for-tiktok-style-swiper
 * Adapted for PRDKT v2.0 prediction market cards
 *
 * Features:
 * - Smooth vertical swiping (touch + mouse + wheel)
 * - All cards render with proper z-index stacking
 * - No blinking or gaps between cards
 * - Simple state management (no complex motion values)
 * - Horizontal swipe for social features
 * - Threshold-based navigation (>100px or fast velocity)
 *
 * Architecture:
 * - Direct event handlers (no Framer Motion complexity)
 * - CSS transforms for GPU acceleration
 * - Simple opacity transitions during drag
 * - Absolute positioning eliminates gaps
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useSwipe } from '@/lib/hooks/use-swipe';
import { PredictionCard } from '@/components/features/prediction-card';
import type { Market } from '@/lib/types/models';

interface CardStackProps {
  markets: Market[];
  initialIndex?: number;
  onPredictYes?: (market: Market, position: 'YES' | 'NO') => void;
  onPredictNo?: (market: Market, position: 'YES' | 'NO') => void;
  onProfileView?: (username: string) => void;
  onCommentsOpen?: (marketId: string) => void;
  onRefresh?: () => void;
}

export function CardStack({
  markets,
  initialIndex = 0,
  onPredictYes,
  onPredictNo,
  onProfileView,
  onCommentsOpen,
  onRefresh,
}: CardStackProps) {
  // State management
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Sync with external initialIndex changes (e.g., from saves page navigation)
  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);
  const [startY, setStartY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastWheelTime = useRef(0);
  const WHEEL_COOLDOWN = 300; // ms - prevents trackpad from triggering multiple card changes

  // Edge case detection
  const isFirstCard = currentIndex === 0;
  const isLastCard = currentIndex >= markets.length - 1;
  const currentMarket = markets[currentIndex];

  // Drag handlers (unified for touch and mouse)
  const handleStart = useCallback((clientY: number) => {
    setStartY(clientY);
    setIsDragging(true);
    setDragOffset(0);
  }, []);

  const handleMove = useCallback((clientY: number) => {
    if (!isDragging) return;
    const diff = startY - clientY;
    setDragOffset(diff);
  }, [isDragging, startY]);

  const handleEnd = useCallback(async () => {
    setIsDragging(false);

    // Threshold: >100px or fast swipe
    if (Math.abs(dragOffset) > 100) {
      if (dragOffset > 0 && !isLastCard) {
        // Swiped up → next card
        setCurrentIndex((prev) => prev + 1);
      } else if (dragOffset < 0 && !isFirstCard) {
        // Swiped down → previous card
        setCurrentIndex((prev) => prev - 1);
      } else if (dragOffset < 0 && isFirstCard && onRefresh) {
        // Pull down on first card → refresh
        setIsRefreshing(true);
        await onRefresh();
        setIsRefreshing(false);
      }
    }

    setDragOffset(0);
  }, [dragOffset, isFirstCard, isLastCard, onRefresh]);

  // Touch events
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    handleStart(e.touches[0].clientY);
  }, [handleStart]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    handleMove(e.touches[0].clientY);
  }, [handleMove]);

  const handleTouchEnd = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  // Mouse events
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    handleStart(e.clientY);
  }, [handleStart]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    handleMove(e.clientY);
  }, [handleMove]);

  const handleMouseUp = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  // Wheel event for desktop (throttled to prevent trackpad multi-firing)
  const handleWheel = useCallback((e: React.WheelEvent) => {
    const now = Date.now();

    // Throttle: ignore events within cooldown period
    if (now - lastWheelTime.current < WHEEL_COOLDOWN) {
      return;
    }

    lastWheelTime.current = now;

    if (e.deltaY > 0 && !isLastCard) {
      setCurrentIndex((prev) => prev + 1);
    } else if (e.deltaY < 0 && !isFirstCard) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [isFirstCard, isLastCard, WHEEL_COOLDOWN]);

  // Calculate card position and opacity
  const getCardStyle = useCallback((index: number): React.CSSProperties => {
    // Position: offset by index, apply drag offset
    const offset = (index - currentIndex) * 100 +
                   (isDragging ? -dragOffset / 5 : 0);

    // Opacity: fade non-current cards
    let opacity = 1;
    if (isDragging) {
      if (dragOffset > 0) {
        // Dragging up
        opacity = index === markets.length - 1 ? 1 :
                  index === currentIndex ? 0.7 :
                  index === currentIndex + 1 ? 1 : 0.5;
      } else if (dragOffset < 0) {
        // Dragging down
        opacity = index === 0 ? 1 :
                  index === currentIndex ? 0.7 :
                  index === currentIndex - 1 ? 1 : 0.5;
      }
    } else {
      opacity = index === currentIndex ? 1 : 0.5;
    }

    return {
      opacity,
      transform: `translateY(${offset}%)`,
      transition: isDragging
        ? 'none'
        : 'transform 200ms ease-in, opacity 500ms ease-in',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: index === currentIndex ? 10 : 5,
    };
  }, [currentIndex, isDragging, dragOffset, markets.length]);

  // Horizontal swipe handlers for social features
  const handleProfileView = useCallback(() => {
    if (currentMarket && onProfileView) {
      onProfileView(currentMarket.creatorUsername);
    }
  }, [currentMarket, onProfileView]);

  const handleCommentsOpen = useCallback(() => {
    if (currentMarket && onCommentsOpen) {
      onCommentsOpen(currentMarket.id);
    }
  }, [currentMarket, onCommentsOpen]);

  const horizontalSwipeHandlers = useSwipe({
    onSwipeLeft: handleProfileView,
    onSwipeRight: handleCommentsOpen,
    onSwipeUp: () => {}, // Handled by vertical drag
    onSwipeDown: () => {}, // Handled by vertical drag
  });

  return (
    <div
      {...horizontalSwipeHandlers}
      ref={containerRef}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="relative h-full w-full overflow-hidden bg-near-black"
      style={{
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'pan-x', // Allow horizontal, block vertical scroll
      }}
    >
      {/* Refresh indicator */}
      {isRefreshing && isFirstCard && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 pointer-events-none">
          <div className="bg-neon-cyan/90 text-black px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            Refreshing...
          </div>
        </div>
      )}

      {/* Render all cards */}
      {markets.map((market, index) => (
        <div
          key={market.id}
          style={getCardStyle(index)}
          className="select-none"
        >
          <PredictionCard
            market={market}
            isActive={index === currentIndex}
            onPredictYes={
              index === currentIndex
                ? () => onPredictYes?.(market, 'YES')
                : undefined
            }
            onPredictNo={
              index === currentIndex
                ? () => onPredictNo?.(market, 'NO')
                : undefined
            }
          />
        </div>
      ))}

      {/* Debug Info (development only) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg text-xs text-white z-50 pointer-events-none">
          <div>Card: {currentIndex + 1} / {markets.length}</div>
          <div>Drag: {dragOffset.toFixed(0)}px</div>
          <div className="text-xs text-gray-400 mt-1">
            {isFirstCard && '(First - pull to refresh)'}
            {isLastCard && '(Last - no more cards)'}
          </div>
        </div>
      )}
    </div>
  );
}
