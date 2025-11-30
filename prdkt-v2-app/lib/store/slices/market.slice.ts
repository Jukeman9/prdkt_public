import { StateCreator } from 'zustand';
import type { Market } from '@/lib/types/models';

export interface MarketState {
  // Markets data
  markets: Market[];
  filteredMarkets: Market[];
  sortBy: 'trending' | 'ending-soon' | 'volume' | 'newest';
  searchQuery: string;

  // Cache
  marketCache: Record<string, Market>;
  lastFetchTime: number;

  // Actions
  setMarkets: (markets: Market[]) => void;
  addMarket: (market: Market) => void;
  updateMarket: (id: string, updates: Partial<Market>) => void;
  setSortBy: (sort: 'trending' | 'ending-soon' | 'volume' | 'newest') => void;
  setSearchQuery: (query: string) => void;
  filterMarkets: () => void;
  cacheMarket: (market: Market) => void;
  getCachedMarket: (id: string) => Market | undefined;
  clearMarketCache: () => void;
  resetMarkets: () => void;
}

const initialState = {
  markets: [],
  filteredMarkets: [],
  sortBy: 'trending' as const,
  searchQuery: '',
  marketCache: {},
  lastFetchTime: 0,
};

export const createMarketSlice: StateCreator<MarketState> = (set, get) => ({
  ...initialState,

  setMarkets: (markets) =>
    set(() => ({
      markets,
      filteredMarkets: markets,
      lastFetchTime: Date.now(),
    })),

  addMarket: (market) =>
    set((state) => ({
      markets: [market, ...state.markets],
      filteredMarkets: [market, ...state.filteredMarkets],
      marketCache: {
        ...state.marketCache,
        [market.id]: market,
      },
    })),

  updateMarket: (id, updates) =>
    set((state) => {
      const updateMarketInArray = (markets: Market[]) =>
        markets.map((m) => (m.id === id ? { ...m, ...updates } : m));

      // Update cache only if market exists in cache
      const updatedCache = { ...state.marketCache };
      if (updatedCache[id]) {
        updatedCache[id] = { ...updatedCache[id], ...updates } as Market;
      }

      return {
        markets: updateMarketInArray(state.markets),
        filteredMarkets: updateMarketInArray(state.filteredMarkets),
        marketCache: updatedCache,
      };
    }),

  setSortBy: (sort) =>
    set(() => ({
      sortBy: sort,
    })),

  setSearchQuery: (query) =>
    set(() => ({
      searchQuery: query,
    })),

  filterMarkets: () =>
    set((state) => {
      let filtered = [...state.markets];

      // Apply search filter
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        filtered = filtered.filter((m) =>
          m.question.toLowerCase().includes(query) ||
          m.creatorUsername.toLowerCase().includes(query)
        );
      }

      // Apply sorting
      switch (state.sortBy) {
        case 'trending':
          filtered.sort((a, b) => {
            const aScore = (a.isHot ? 100 : 0) + (a.isTrending ? 50 : 0) + a.volume;
            const bScore = (b.isHot ? 100 : 0) + (b.isTrending ? 50 : 0) + b.volume;
            return bScore - aScore;
          });
          break;
        case 'ending-soon':
          filtered.sort((a, b) => a.endsAt.getTime() - b.endsAt.getTime());
          break;
        case 'volume':
          filtered.sort((a, b) => b.volume - a.volume);
          break;
        case 'newest':
          filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
          break;
      }

      return {
        filteredMarkets: filtered,
      };
    }),

  cacheMarket: (market) =>
    set((state) => ({
      marketCache: {
        ...state.marketCache,
        [market.id]: market,
      },
    })),

  getCachedMarket: (id) => {
    const state = get();
    return state.marketCache[id];
  },

  clearMarketCache: () =>
    set(() => ({
      marketCache: {},
    })),

  resetMarkets: () => set(initialState),
});
