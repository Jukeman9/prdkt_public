import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createUserSlice, UserState } from './slices/user.slice';
import { createPredictionSlice, PredictionState } from './slices/prediction.slice';
import { createMarketSlice, MarketState } from './slices/market.slice';
import { createUISlice, UIState } from './slices/ui.slice';
import { createAnalyticsSlice, AnalyticsState } from './slices/analytics.slice';
import { createSavedMarketsSlice, SavedMarketsState } from './slices/saved-markets.slice';
import { createCreateMarketSlice, CreateMarketState } from './slices/create-market.slice';
import { createAnimatedStatsSlice, AnimatedStatsState } from './slices/animated-stats.slice';

// Combined store type
type Store = UserState & PredictionState & MarketState & UIState & AnalyticsState & SavedMarketsState & CreateMarketState & AnimatedStatsState;

export const useStore = create<Store>()(
  devtools(
    persist(
      (...a) => ({
        ...createUserSlice(...a),
        ...createPredictionSlice(...a),
        ...createMarketSlice(...a),
        ...createUISlice(...a),
        ...createAnalyticsSlice(...a),
        ...createSavedMarketsSlice(...a),
        ...createCreateMarketSlice(...a),
        ...createAnimatedStatsSlice(...a),
      }),
      {
        name: 'prdkt-storage', // localStorage key
        version: 10, // Increment when schema changes (v10: add auth state and guest data)
        partialize: (state) => ({
          // User data persistence
          id: state.id,
          username: state.username,
          balance: state.balance,
          totalPredictions: state.totalPredictions,
          correctPredictions: state.correctPredictions,
          accuracy: state.accuracy,
          streak: state.streak,
          totalProfit: state.totalProfit,
          unlockedAchievements: state.unlockedAchievements,
          avatar: state.avatar,
          preferences: state.preferences,
          recentActivity: state.recentActivity,

          // Guest data fields (NEW in v10)
          guestSaves: state.guestSaves,
          guestPredictionDrafts: state.guestPredictionDrafts,
          guestCreateDraft: state.guestCreateDraft,

          // TTL timestamps (NEW in v10)
          activePredictionsExpiry: state.activePredictionsExpiry,
          savedMarketsExpiry: state.savedMarketsExpiry,
          createDraftExpiry: state.createDraftExpiry,

          // Note: isAuthenticated is session-only (not persisted)

          // Prediction data persistence
          predictionHistory: state.predictionHistory,
          activePredictions: state.activePredictions,

          // Market data (cache only, not full markets)
          marketCache: state.marketCache,
          sortBy: state.sortBy,

          // Saved markets (IDs only, markets fetched on load)
          savedMarketIds: Array.from(state.savedMarketIds), // Convert Set to Array for JSON serialization

          // UI preferences
          tutorialCompleted: state.tutorialCompleted,

          // Create market draft (form persistence)
          questionDraft: state.questionDraft,
          selectedTierId: state.selectedTierId,
          extractedDate: state.extractedDate,
          lastSavedAt: state.lastSavedAt,
        }),
        onRehydrateStorage: () => (state) => {
          // Convert savedMarketIds back to Set after rehydration from localStorage
          if (state && Array.isArray(state.savedMarketIds)) {
            state.savedMarketIds = new Set(state.savedMarketIds);
          }

          // v5 → v6 migration: Initialize create market draft fields for existing users
          if (state) {
            if (state.questionDraft === undefined) state.questionDraft = '';
            if (state.selectedTierId === undefined) state.selectedTierId = 'mid-liquidity';
            if (state.extractedDate === undefined) state.extractedDate = null;
            if (state.lastSavedAt === undefined) state.lastSavedAt = null;
          }

          // v6 → v7 migration: Round accuracy to whole number (remove decimals)
          if (state && typeof state.accuracy === 'number' && state.accuracy % 1 !== 0) {
            state.accuracy = Math.round(state.accuracy);
          }

          // v7 → v8 migration: Load demouser data from generated mock data
          // This will happen automatically on next page load due to version change
          // Existing data will be cleared and replaced with initialState from slices

          // v8 → v9 migration: Set demouser balance to $1000, remove active predictions
          // This will happen automatically on next page load due to version change

          // v9 → v10 migration: Add auth state and guest data handling (NEW)
          // Initialize guest data fields for existing users
          if (state) {
            if (state.guestSaves === undefined) state.guestSaves = [];
            if (state.guestPredictionDrafts === undefined) state.guestPredictionDrafts = [];
            if (state.guestCreateDraft === undefined) state.guestCreateDraft = null;
            if (state.isAuthenticated === undefined) state.isAuthenticated = false;

            // Clear expired guest data on rehydration
            state.clearExpiredGuestData();
          }
        },
      }
    ),
    {
      name: 'PRDKT Store',
    }
  )
);

// Selectors for optimized component re-renders (use shallow comparison)
export const selectUserBalance = (state: Store) => state.balance;
export const selectUserStats = (state: Store) => ({
  totalPredictions: state.totalPredictions,
  correctPredictions: state.correctPredictions,
  accuracy: state.accuracy,
  streak: state.streak,
  totalProfit: state.totalProfit,
});
export const selectUserPreferences = (state: Store) => state.preferences;
export const selectActivePredictions = (state: Store) => state.activePredictions;
export const selectPredictionHistory = (state: Store) => state.predictionHistory;
export const selectMarkets = (state: Store) => state.markets;
export const selectFilteredMarkets = (state: Store) => state.filteredMarkets;
export const selectCurrentModal = (state: Store) => state.currentModal;
export const selectLoading = (key: string) => (state: Store) => state.loadingStates[key] || false;
export const selectEngagement = (state: Store) => state.engagement;
export const selectConversionFunnel = (state: Store) => state.conversionFunnel;
export const selectSavedMarkets = (state: Store) => state.savedMarkets;
export const selectSavedMarketIds = (state: Store) => state.savedMarketIds;
export const selectFilteredSavedMarkets = (state: Store) => state.getFilteredSavedMarkets();
export const selectMarketStats = (marketId: string) => (state: Store) => state.getMarketStats(marketId);
