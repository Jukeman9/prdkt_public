import { StateCreator } from 'zustand';
import type { Market } from '@/lib/types/models';

export interface SavedMarketsState {
  // Saved market IDs (persisted to localStorage)
  savedMarketIds: Set<string>;

  // Cached saved markets data (not persisted, refreshed on app load)
  savedMarkets: Market[];

  // Filter for saved markets view
  savedMarketsFilter: 'all' | 'active' | 'resolved';

  // Actions
  saveMarket: (marketId: string) => void;
  unsaveMarket: (marketId: string) => void;
  isSaved: (marketId: string) => boolean;
  setSavedMarkets: (markets: Market[]) => void;
  setSavedMarketsFilter: (filter: 'all' | 'active' | 'resolved') => void;
  getFilteredSavedMarkets: () => Market[];
  clearSavedMarkets: () => void;
}

const initialState = {
  savedMarketIds: new Set<string>(),
  savedMarkets: [],
  savedMarketsFilter: 'all' as const,
};

export const createSavedMarketsSlice: StateCreator<SavedMarketsState> = (set, get) => ({
  ...initialState,

  saveMarket: (marketId) =>
    set((state: any) => {
      const isAuthenticated = state.isAuthenticated;
      const guestSaves = state.guestSaves || [];

      // Check save limit for guests
      if (!isAuthenticated && guestSaves.length >= 5) {
        // Show auth modal with save_limit reason
        if (state.setShowAuthModal && state.setAuthPromptReason) {
          state.setShowAuthModal(true);
          state.setAuthPromptReason('save_limit');
        }
        return state; // Don't save
      }

      if (!isAuthenticated) {
        // Guest: Add to guestSaves with TTL
        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
        return {
          guestSaves: [...guestSaves, marketId],
          savedMarketsExpiry: Date.now() + SEVEN_DAYS_MS,
        };
      } else {
        // Authenticated: Add to savedMarketIds
        const newSavedIds = new Set<string>(state.savedMarketIds);
        newSavedIds.add(marketId);
        return {
          savedMarketIds: newSavedIds,
        };
      }
    }),

  unsaveMarket: (marketId) =>
    set((state: any) => {
      const isAuthenticated = state.isAuthenticated;
      const guestSaves = state.guestSaves || [];

      if (!isAuthenticated) {
        // Guest: Remove from guestSaves
        return {
          guestSaves: guestSaves.filter((id: string) => id !== marketId),
        };
      } else {
        // Authenticated: Remove from savedMarketIds
        const newSavedIds = new Set<string>(state.savedMarketIds);
        newSavedIds.delete(marketId);
        return {
          savedMarketIds: newSavedIds,
          // Also remove from cached savedMarkets array
          savedMarkets: state.savedMarkets.filter((m: Market) => m.id !== marketId),
        };
      }
    }),

  isSaved: (marketId) => {
    const state: any = get();
    const isAuthenticated = state.isAuthenticated;

    if (!isAuthenticated) {
      // Guest: Check guestSaves
      const guestSaves = state.guestSaves || [];
      return guestSaves.includes(marketId);
    } else {
      // Authenticated: Check savedMarketIds
      return state.savedMarketIds.has(marketId);
    }
  },

  setSavedMarkets: (markets) =>
    set(() => ({
      savedMarkets: markets,
    })),

  setSavedMarketsFilter: (filter) =>
    set(() => ({
      savedMarketsFilter: filter,
    })),

  getFilteredSavedMarkets: () => {
    const state = get();
    const { savedMarkets, savedMarketsFilter } = state;

    if (savedMarketsFilter === 'all') {
      return savedMarkets;
    }

    const now = new Date();

    if (savedMarketsFilter === 'active') {
      return savedMarkets.filter((market) => new Date(market.endsAt) > now);
    }

    if (savedMarketsFilter === 'resolved') {
      return savedMarkets.filter((market) => new Date(market.endsAt) <= now);
    }

    return savedMarkets;
  },

  clearSavedMarkets: () => set(initialState),
});
