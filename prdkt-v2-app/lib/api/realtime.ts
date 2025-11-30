/**
 * Real-time Update Simulation
 *
 * Simulates WebSocket-style updates using setTimeout/setInterval
 * For demo purposes - will be replaced with Supabase Realtime in production
 */

export type RealtimeEvent =
  | 'market_odds_update'
  | 'new_participant'
  | 'volume_change'
  | 'market_resolution'
  | 'achievement_unlock';

export interface RealtimeMessage {
  type: RealtimeEvent;
  marketId?: string;
  userId?: string;
  data: Record<string, unknown>;
  timestamp: number;
}

type RealtimeCallback = (message: RealtimeMessage) => void;

class RealtimeSimulator {
  private listeners: Map<RealtimeEvent, Set<RealtimeCallback>> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private isActive: boolean = false;

  /**
   * Start real-time simulation
   */
  start(): void {
    if (this.isActive) {
      console.warn('Realtime simulator already active');
      return;
    }

    this.isActive = true;

    // Simulate market odds updates every 5-10 seconds
    const oddsInterval = setInterval(() => {
      if (!this.isActive) return;

      const marketIds = this.getActiveMarketIds();
      if (marketIds.length > 0) {
        const randomMarketId = marketIds[Math.floor(Math.random() * marketIds.length)];

        // Small random change in odds (-2% to +2%)
        const change = (Math.random() - 0.5) * 4;

        this.emit('market_odds_update', {
          marketId: randomMarketId,
          change,
        });
      }
    }, 5000 + Math.random() * 5000); // 5-10 seconds

    this.intervals.set('odds', oddsInterval);

    // Simulate new participants every 10-20 seconds
    const participantInterval = setInterval(() => {
      if (!this.isActive) return;

      const marketIds = this.getActiveMarketIds();
      if (marketIds.length > 0) {
        const randomMarketId = marketIds[Math.floor(Math.random() * marketIds.length)];

        this.emit('new_participant', {
          marketId: randomMarketId,
          userId: `user-${Math.floor(Math.random() * 1000)}`,
        });
      }
    }, 10000 + Math.random() * 10000); // 10-20 seconds

    this.intervals.set('participants', participantInterval);

    // Simulate volume changes every 15-30 seconds
    const volumeInterval = setInterval(() => {
      if (!this.isActive) return;

      const marketIds = this.getActiveMarketIds();
      if (marketIds.length > 0) {
        const randomMarketId = marketIds[Math.floor(Math.random() * marketIds.length)];

        // Random volume increase ($10-$500)
        const volumeIncrease = 10 + Math.random() * 490;

        this.emit('volume_change', {
          marketId: randomMarketId,
          volumeIncrease,
        });
      }
    }, 15000 + Math.random() * 15000); // 15-30 seconds

    this.intervals.set('volume', volumeInterval);
  }

  /**
   * Stop real-time simulation
   */
  stop(): void {
    this.isActive = false;

    this.intervals.forEach((interval) => {
      clearInterval(interval);
    });

    this.intervals.clear();
  }

  /**
   * Subscribe to realtime events
   */
  subscribe(event: RealtimeEvent, callback: RealtimeCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }

    const callbacks = this.listeners.get(event)!;
    callbacks.add(callback);

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback);
    };
  }

  /**
   * Emit a realtime event
   */
  private emit(event: RealtimeEvent, data: Record<string, unknown>): void {
    const message: RealtimeMessage = {
      type: event,
      data,
      timestamp: Date.now(),
      marketId: data.marketId as string | undefined,
      userId: data.userId as string | undefined,
    };

    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(message);
        } catch (error) {
          console.error('Error in realtime callback:', error);
        }
      });
    }
  }

  /**
   * Get active market IDs (placeholder - would come from store)
   */
  private getActiveMarketIds(): string[] {
    // Placeholder - in real implementation, get from Zustand store
    return ['market-1', 'market-2', 'market-3', 'market-4', 'market-5'];
  }

  /**
   * Manually trigger an event (for testing/demo)
   */
  triggerEvent(event: RealtimeEvent, data: Record<string, unknown>): void {
    this.emit(event, data);
  }

  /**
   * Get subscription count for an event
   */
  getSubscriptionCount(event: RealtimeEvent): number {
    return this.listeners.get(event)?.size || 0;
  }

  /**
   * Get total subscription count
   */
  getTotalSubscriptions(): number {
    let total = 0;
    this.listeners.forEach((callbacks) => {
      total += callbacks.size;
    });
    return total;
  }

  /**
   * Check if simulator is active
   */
  get active(): boolean {
    return this.isActive;
  }
}

// Singleton instance
export const realtimeSimulator = new RealtimeSimulator();

/**
 * Hook-friendly subscription helper
 */
export function subscribeToRealtimeEvent(
  event: RealtimeEvent,
  callback: RealtimeCallback
): () => void {
  return realtimeSimulator.subscribe(event, callback);
}

/**
 * Initialize realtime simulation (call once on app start)
 */
export function initializeRealtime(): void {
  // Start simulation only in development
  if (process.env.NODE_ENV === 'development') {
    realtimeSimulator.start();
    console.log('Realtime simulator started');

    // Cleanup on window unload
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        realtimeSimulator.stop();
      });
    }
  }
}

/**
 * Cleanup realtime simulation
 */
export function cleanupRealtime(): void {
  realtimeSimulator.stop();
}
