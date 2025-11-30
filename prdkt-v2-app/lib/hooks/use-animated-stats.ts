import { useEffect, useState, useRef } from 'react';
import { useStore } from '@/lib/store';

/**
 * useAnimatedStats Hook
 *
 * Manages live stat animation for market cards with random increments.
 * Stats persist in Zustand store across card swipes (session-based).
 *
 * Features:
 * - Random update intervals (2-5 seconds)
 * - Volume increments: 5-15% per update
 * - Participants increments: 1-5 per update
 * - Only animates when card is active
 * - Growth limits: 5x volume, 3x participants
 *
 * @example
 * ```tsx
 * const { animatedVolume, animatedParticipants } = useAnimatedStats({
 *   marketId: market.id,
 *   isActive: true,
 *   initialVolume: market.volume,
 *   initialParticipants: market.participants,
 * });
 * ```
 */

interface UseAnimatedStatsProps {
  marketId: string;
  isActive: boolean;
  initialVolume: number;
  initialParticipants: number;
}

interface UseAnimatedStatsReturn {
  animatedVolume: number;
  animatedParticipants: number;
}

// Helper: Generate random number between min and max (inclusive)
const randomBetween = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

// Helper: Generate random integer between min and max (inclusive)
const randomIntBetween = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export function useAnimatedStats({
  marketId,
  isActive,
  initialVolume,
  initialParticipants,
}: UseAnimatedStatsProps): UseAnimatedStatsReturn {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get store actions
  const getMarketStats = useStore((state) => state.getMarketStats);
  const updateMarketStats = useStore((state) => state.updateMarketStats);

  // Initialize state from store or fallback to initial values
  const existingStats = getMarketStats(marketId);
  const [stats, setStats] = useState({
    volume: existingStats?.volume ?? initialVolume,
    participants: existingStats?.participants ?? initialParticipants,
  });

  // Store initial values as refs for limit calculations
  const initialVolumeRef = useRef(initialVolume);
  const initialParticipantsRef = useRef(initialParticipants);

  // Update refs if initial values change (shouldn't happen often)
  useEffect(() => {
    initialVolumeRef.current = initialVolume;
    initialParticipantsRef.current = initialParticipants;
  }, [initialVolume, initialParticipants]);

  // Sync with store on mount (in case stats exist from previous render)
  useEffect(() => {
    const existingStats = getMarketStats(marketId);
    if (existingStats) {
      setStats({
        volume: existingStats.volume,
        participants: existingStats.participants,
      });
    }
  }, [marketId, getMarketStats]);

  // Sync state changes back to store
  useEffect(() => {
    updateMarketStats(marketId, stats);
  }, [stats, marketId, updateMarketStats]);

  // Animation logic
  useEffect(() => {
    // Only run animation if card is active
    if (!isActive) {
      // Clear interval if it exists
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Function to update stats with random increments
    const updateStats = () => {
      setStats((prevStats) => {
        // Calculate max limits
        const maxVolume = initialVolumeRef.current * 5;
        const maxParticipants = initialParticipantsRef.current * 3;

        // Check if we've hit limits
        const volumeAtLimit = prevStats.volume >= maxVolume;
        const participantsAtLimit = prevStats.participants >= maxParticipants;

        let newVolume = prevStats.volume;
        let newParticipants = prevStats.participants;

        // Update volume (5-15% increase)
        if (!volumeAtLimit) {
          const incrementPercent = randomBetween(0.05, 0.15);
          newVolume = Math.round(prevStats.volume * (1 + incrementPercent));

          // Cap at max
          if (newVolume > maxVolume) {
            newVolume = maxVolume;
            if (process.env.NODE_ENV === 'development') {
              console.warn(`Market ${marketId} volume reached max growth (5x)`);
            }
          }
        }

        // Update participants (1-5 increase)
        if (!participantsAtLimit) {
          const incrementAmount = randomIntBetween(1, 5);
          newParticipants = prevStats.participants + incrementAmount;

          // Cap at max
          if (newParticipants > maxParticipants) {
            newParticipants = maxParticipants;
            if (process.env.NODE_ENV === 'development') {
              console.warn(`Market ${marketId} participants reached max growth (3x)`);
            }
          }
        }

        return {
          volume: newVolume,
          participants: newParticipants,
        };
      });
    };

    // Set up interval with random delay (2-5 seconds)
    const scheduleNextUpdate = () => {
      const delay = randomIntBetween(2000, 5000);
      intervalRef.current = setTimeout(() => {
        updateStats();
        scheduleNextUpdate(); // Schedule next update
      }, delay);
    };

    // Start the animation loop
    scheduleNextUpdate();

    // Cleanup on unmount or when isActive changes
    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, marketId, updateMarketStats]);

  return {
    animatedVolume: stats.volume,
    animatedParticipants: stats.participants,
  };
}
