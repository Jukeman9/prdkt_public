import { useState, useEffect, useRef, useMemo } from 'react';
import { formatCountdown, getTimeRemaining } from '@/lib/utils/time';

interface UseCountdownOptions {
  /** End time for countdown */
  endTime: Date | string;

  /** Update interval in milliseconds (default: adaptive based on duration) */
  interval?: number;

  /** Callback when countdown reaches zero */
  onComplete?: () => void;
}

interface UseCountdownReturn {
  /** Formatted time string (e.g., "5h 30m") */
  timeLeft: string;

  /** Milliseconds remaining (for logic checks) */
  msRemaining: number;

  /** Whether market has ended */
  isExpired: boolean;
}

/**
 * Custom hook for live countdown timer with adaptive throttling
 * Updates every 1s for <1 hour, every 60s for >1 hour (battery optimization)
 */
export function useCountdown({
  endTime,
  interval,
  onComplete,
}: UseCountdownOptions): UseCountdownReturn {
  const [msRemaining, setMsRemaining] = useState(() => getTimeRemaining(endTime));
  const [timeLeft, setTimeLeft] = useState(() => formatCountdown(endTime));
  const completedRef = useRef(false);

  // Adaptive throttling: 1s for <1 hour, 60s for >1 hour
  const updateInterval = useMemo(() => {
    if (interval !== undefined) return interval;
    const oneHourMs = 60 * 60 * 1000;
    return msRemaining < oneHourMs ? 1000 : 60000;
  }, [interval, msRemaining]);

  // Reset state when endTime changes
  useEffect(() => {
    setMsRemaining(getTimeRemaining(endTime));
    setTimeLeft(formatCountdown(endTime));
    completedRef.current = false;
  }, [endTime]);

  // Main countdown interval
  useEffect(() => {
    // Skip if already expired
    if (msRemaining <= 0) {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
      return;
    }

    // Update countdown every [updateInterval] milliseconds
    const intervalId = setInterval(() => {
      const remaining = getTimeRemaining(endTime);
      setMsRemaining(remaining);
      setTimeLeft(formatCountdown(endTime));

      // Trigger completion callback once
      if (remaining <= 0 && !completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
    }, updateInterval);

    // Cleanup: CRITICAL for memory leak prevention
    return () => clearInterval(intervalId);
  }, [endTime, updateInterval, msRemaining, onComplete]);

  return {
    timeLeft,
    msRemaining,
    isExpired: msRemaining <= 0,
  };
}
