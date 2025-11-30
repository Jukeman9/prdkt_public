import { StateCreator } from 'zustand';

/**
 * Animated Stats State - Session-based stat persistence for live animations
 *
 * Tracks animated volume and participants for markets in the feed.
 * Stats persist during session (survive card swipes) but reset on page refresh.
 * NOT persisted to localStorage - session-only memory.
 */

export interface MarketStats {
  volume: number;
  participants: number;
  lastUpdated: number; // Timestamp in ms
}

export interface AnimatedStatsState {
  // Market stats keyed by market ID (session-only, not persisted)
  marketStats: Record<string, MarketStats>;

  // Actions
  getMarketStats: (marketId: string) => MarketStats | undefined;
  updateMarketStats: (marketId: string, stats: { volume: number; participants: number }) => void;
  resetMarketStats: (marketId: string) => void;
  clearAllStats: () => void;
}

const initialState = {
  marketStats: {} as Record<string, MarketStats>,
};

export const createAnimatedStatsSlice: StateCreator<AnimatedStatsState> = (set, get) => ({
  ...initialState,

  getMarketStats: (marketId) => {
    return get().marketStats[marketId];
  },

  updateMarketStats: (marketId, stats) =>
    set((state) => ({
      marketStats: {
        ...state.marketStats,
        [marketId]: {
          volume: stats.volume,
          participants: stats.participants,
          lastUpdated: Date.now(),
        },
      },
    })),

  resetMarketStats: (marketId) =>
    set((state) => {
      const newStats = { ...state.marketStats };
      delete newStats[marketId];
      return { marketStats: newStats };
    }),

  clearAllStats: () =>
    set(() => ({
      marketStats: {},
    })),
});
