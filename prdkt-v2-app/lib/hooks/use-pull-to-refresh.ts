/**
 * Pull-to-refresh hook for mobile-friendly refresh gesture
 */

import { useEffect, useRef, useState } from 'react';

interface UsePullToRefreshOptions {
  onRefresh: () => Promise<void> | void;
  threshold?: number; // Minimum pull distance to trigger refresh (px)
  resistance?: number; // Pull resistance (0-1, lower = more resistance)
  enabled?: boolean;
}

export function usePullToRefresh({
  onRefresh,
  threshold = 80,
  resistance = 0.5,
  enabled = true,
}: UsePullToRefreshOptions) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const startY = useRef(0);
  const currentY = useRef(0);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleTouchStart = (e: TouchEvent) => {
      // Only start pull-to-refresh if scrolled to top
      const container = containerRef.current || document.documentElement;
      if (container.scrollTop === 0) {
        startY.current = e.touches[0].clientY;
        isDragging.current = true;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging.current || isRefreshing) return;

      currentY.current = e.touches[0].clientY;
      const diff = currentY.current - startY.current;

      // Only pull down
      if (diff > 0) {
        // Prevent default scroll behavior while pulling
        e.preventDefault();

        // Apply resistance
        const distance = diff * resistance;
        setPullDistance(Math.min(distance, threshold * 1.5));

        // Trigger haptic feedback at threshold
        if (distance >= threshold && window.navigator.vibrate) {
          window.navigator.vibrate(10);
        }
      }
    };

    const handleTouchEnd = async () => {
      if (!isDragging.current) return;

      isDragging.current = false;

      if (pullDistance >= threshold) {
        setIsRefreshing(true);
        setPullDistance(threshold); // Lock at threshold during refresh

        try {
          await onRefresh();

          // Success haptic feedback
          if (window.navigator.vibrate) {
            window.navigator.vibrate([10, 50, 10]);
          }
        } catch (error) {
          console.error('Pull-to-refresh error:', error);

          // Error haptic feedback
          if (window.navigator.vibrate) {
            window.navigator.vibrate([50, 100, 50]);
          }
        } finally {
          // Animate back to 0
          setTimeout(() => {
            setIsRefreshing(false);
            setPullDistance(0);
          }, 300);
        }
      } else {
        // Snap back if didn't reach threshold
        setPullDistance(0);
      }
    };

    const container = containerRef.current || document;
    container.addEventListener('touchstart', handleTouchStart as EventListener, {
      passive: false,
    });
    container.addEventListener('touchmove', handleTouchMove as EventListener, {
      passive: false,
    });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart as EventListener);
      container.removeEventListener('touchmove', handleTouchMove as EventListener);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [enabled, onRefresh, threshold, resistance, isRefreshing, pullDistance]);

  return {
    isRefreshing,
    pullDistance,
    isPulling: pullDistance > 0,
    isAtThreshold: pullDistance >= threshold,
    containerRef,
  };
}
