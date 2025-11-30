/**
 * Swipe detection hook for PRDKT v2.0
 *
 * Gesture system:
 * - Vertical swipes: Navigation (up = next, down = refresh)
 * - Horizontal swipes: Social (left = profile, right = comments)
 * - Buttons ONLY: YES/NO predictions with confirmation modal
 * - NO swipe gestures for making predictions
 */

import { useSwipeable, SwipeableHandlers } from 'react-swipeable';
import { SWIPE_THRESHOLDS } from '@/lib/utils/animations';

export interface SwipeHandlers {
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwiping?: (deltaX: number, deltaY: number) => void;
}

export interface UseSwipeOptions extends SwipeHandlers {
  enabled?: boolean;
  preventScroll?: boolean;
}

/**
 * Custom swipe detection hook with proper thresholds
 *
 * @param handlers - Callback functions for each swipe direction
 * @param options - Additional configuration options
 * @returns SwipeableHandlers to attach to an element
 */
export function useSwipe(
  handlers: SwipeHandlers,
  options: Omit<UseSwipeOptions, keyof SwipeHandlers> = {}
): SwipeableHandlers {
  const { enabled = true, preventScroll = true } = options;

  const swipeHandlers = useSwipeable({
    onSwipedUp: (eventData) => {
      if (enabled && handlers.onSwipeUp) {
        const delta = Math.abs(eventData.deltaY);
        // Check if swipe meets navigation threshold
        if (delta >= SWIPE_THRESHOLDS.navigation) {
          handlers.onSwipeUp();
        }
      }
    },

    onSwipedDown: (eventData) => {
      if (enabled && handlers.onSwipeDown) {
        const delta = Math.abs(eventData.deltaY);
        // Check if swipe meets navigation threshold
        if (delta >= SWIPE_THRESHOLDS.navigation) {
          handlers.onSwipeDown();
        }
      }
    },

    onSwipedLeft: (eventData) => {
      if (enabled && handlers.onSwipeLeft) {
        const delta = Math.abs(eventData.deltaX);
        // Check if swipe meets social threshold
        if (delta >= SWIPE_THRESHOLDS.social) {
          handlers.onSwipeLeft();
        }
      }
    },

    onSwipedRight: (eventData) => {
      if (enabled && handlers.onSwipeRight) {
        const delta = Math.abs(eventData.deltaX);
        // Check if swipe meets social threshold
        if (delta >= SWIPE_THRESHOLDS.social) {
          handlers.onSwipeRight();
        }
      }
    },

    onSwiping: (eventData) => {
      if (enabled && handlers.onSwiping) {
        handlers.onSwiping(eventData.deltaX, eventData.deltaY);
      }
    },

    // Configuration
    delta: 10, // Minimum distance before swipe detection starts
    preventScrollOnSwipe: preventScroll, // Prevent scroll during swipe
    trackMouse: true, // Also track mouse for desktop testing
    trackTouch: true, // Track touch events
    rotationAngle: 0, // No rotation
  });

  return swipeHandlers;
}

/**
 * Get swipe progress as a percentage (0-1)
 * Useful for visual feedback during swipe
 */
export function getSwipeProgress(
  delta: number,
  threshold: number,
  maxProgress = 1.5
): number {
  const progress = Math.abs(delta) / threshold;
  return Math.min(progress, maxProgress);
}

/**
 * Determine if swipe should trigger action based on delta and velocity
 */
export function shouldTriggerSwipe(
  delta: number,
  velocity: number,
  threshold: number
): boolean {
  const absDelta = Math.abs(delta);
  const absVelocity = Math.abs(velocity);

  // Trigger if either:
  // 1. Delta exceeds threshold
  // 2. Velocity is high enough (quick swipe)
  return (
    absDelta >= threshold ||
    absVelocity > SWIPE_THRESHOLDS.velocity
  );
}
