import { useCallback, useRef } from 'react';

export interface UseLongPressOptions {
  onLongPress: () => void;
  onShortPress?: () => void;
  onRelease?: () => void; // Called when press is released (mouseup/touchend)
  threshold?: number; // ms to trigger long press (default: 500ms)
  preventDefault?: boolean; // Prevent default touch behavior
  movementThreshold?: number; // Maximum movement in px to still count as long press (default: 10px)
}

export interface UseLongPressReturn {
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  onTouchMove: (e: React.TouchEvent) => void;
}

/**
 * Custom hook for detecting long press gestures with movement detection
 * Works with both mouse and touch events
 *
 * INDUSTRY STANDARDS:
 * - Movement threshold: 10px (iOS/Android standard for tap vs. pan discrimination)
 * - Time threshold: 500ms (iOS long press standard)
 * - Prevents unintentional activation during swipes
 *
 * @example
 * const longPressHandlers = useLongPress({
 *   onLongPress: () => console.log('Long press detected'),
 *   onShortPress: () => console.log('Short press/tap'),
 *   threshold: 500,
 *   movementThreshold: 10
 * });
 *
 * return <div {...longPressHandlers}>Press and hold me</div>
 */
export function useLongPress({
  onLongPress,
  onShortPress,
  onRelease,
  threshold = 500,
  preventDefault = false, // Changed default to false to allow swipes
  movementThreshold = 10, // iOS/Android standard: 10px touch slop
}: UseLongPressOptions): UseLongPressReturn {
  const timerRef = useRef<NodeJS.Timeout>();
  const isLongPressRef = useRef(false);
  const startPositionRef = useRef<{ x: number; y: number } | null>(null);
  const hasMoved = useRef(false);

  const start = useCallback((x: number, y: number) => {
    isLongPressRef.current = false;
    hasMoved.current = false;
    startPositionRef.current = { x, y };

    timerRef.current = setTimeout(() => {
      // Only trigger long press if finger hasn't moved beyond threshold
      if (!hasMoved.current) {
        isLongPressRef.current = true;
        onLongPress();
      }
    }, threshold);
  }, [onLongPress, threshold]);

  const checkMovement = useCallback((x: number, y: number) => {
    if (!startPositionRef.current) return;

    const deltaX = Math.abs(x - startPositionRef.current.x);
    const deltaY = Math.abs(y - startPositionRef.current.y);
    const totalDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // If movement exceeds threshold, cancel long press
    if (totalDistance > movementThreshold) {
      hasMoved.current = true;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }
    }
  }, [movementThreshold]);

  const clear = useCallback(
    (shouldTriggerShortPress = true) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }

      // Trigger release callback if provided (always fires on release)
      if (onRelease) {
        onRelease();
      }

      // Only trigger short press if:
      // 1. It wasn't a long press
      // 2. User didn't move (wasn't a swipe)
      // 3. onShortPress handler exists
      if (shouldTriggerShortPress && !isLongPressRef.current && !hasMoved.current && onShortPress) {
        onShortPress();
      }

      isLongPressRef.current = false;
      hasMoved.current = false;
      startPositionRef.current = null;
    },
    [onShortPress, onRelease]
  );

  return {
    onMouseDown: (e: React.MouseEvent) => {
      start(e.clientX, e.clientY);
    },
    onMouseMove: (e: React.MouseEvent) => {
      checkMovement(e.clientX, e.clientY);
    },
    onMouseUp: () => clear(true),
    onMouseLeave: () => clear(false),
    onTouchStart: (e: React.TouchEvent) => {
      if (preventDefault) {
        e.preventDefault();
      }
      const touch = e.touches[0];
      start(touch.clientX, touch.clientY);
    },
    onTouchMove: (e: React.TouchEvent) => {
      const touch = e.touches[0];
      checkMovement(touch.clientX, touch.clientY);
    },
    onTouchEnd: () => clear(true),
  } as UseLongPressReturn;
}
