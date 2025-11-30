import { StateCreator } from 'zustand';
import { generatedUsers } from '@/lib/api/mock/generated-data/users';

export interface UserPreferences {
  theme: 'dark'; // Only dark mode supported
  tutorialCompleted: boolean;
}

export interface RecentActivity {
  type: 'prediction' | 'market_creation' | 'achievement' | 'win';
  timestamp: number;
  data: Record<string, unknown>;
}

export interface PredictionDraft {
  marketId: string;
  position: 'YES' | 'NO';
  amount: number;
  timestamp: number;
}

export interface CreateMarketDraft {
  question: string;
  selectedTierId: string;
  extractedDate: string | null;
  timestamp: number;
}

export interface UserState {
  // User data
  id: string;
  username: string;
  balance: number;
  totalPredictions: number; // NOT totalBets - regulatory compliance
  correctPredictions: number;
  accuracy: number; // NOT winRate - regulatory compliance
  streak: number;
  totalProfit: number; // Total profit/loss from all predictions
  unlockedAchievements: string[]; // Array of unlocked achievement IDs
  avatar?: string;

  // Auth state
  isAuthenticated: boolean;

  // Wallet state (read-only, informational)
  walletAddress: string | null;
  walletBalance: string | null; // BNB balance in string format
  isWalletConnected: boolean;

  // Guest data (persisted to localStorage)
  guestSaves: string[]; // Market IDs
  guestPredictionDrafts: PredictionDraft[]; // In-progress predictions
  guestCreateDraft: CreateMarketDraft | null; // In-progress market creation

  // TTL timestamps for guest data (7-day expiry)
  activePredictionsExpiry?: number;
  savedMarketsExpiry?: number;
  createDraftExpiry?: number;

  // Preferences
  preferences: UserPreferences;

  // Recent activity tracking
  recentActivity: RecentActivity[];

  // Actions
  setUser: (user: Partial<UserState>) => void;
  updateBalance: (amount: number) => void;
  incrementPredictions: () => void;
  incrementCorrectPredictions: () => void;
  updateStreak: (newStreak: number) => void;
  addProfit: (profit: number) => void;
  unlockAchievement: (achievementId: string) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  setTutorialCompleted: () => void;
  addActivity: (activity: Omit<RecentActivity, 'timestamp'>) => void;
  clearOldActivity: () => void;
  demoLogin: () => void;
  logout: () => void;
  syncGuestData: () => void;
  clearExpiredGuestData: () => void;
  resetUser: () => void;

  // Wallet actions
  setWalletAddress: (address: string | null) => void;
  setWalletBalance: (balance: string | null) => void;
  connectWallet: (address: string) => void;
  disconnectWallet: () => void;
}

// Load demouser data from generated mock data
const demoUser = generatedUsers.find(u => u.id === 'user-1');

// TTL helper: 7-day expiry for guest data
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const getExpiryTimestamp = (): number => Date.now() + SEVEN_DAYS_MS;

const initialState = {
  // Guest mode defaults
  id: 'guest',
  username: 'Guest',
  balance: 0, // $0 for guests
  totalPredictions: 0,
  correctPredictions: 0,
  accuracy: 0,
  streak: 0,
  totalProfit: 0,
  unlockedAchievements: [],
  avatar: undefined,
  isAuthenticated: false,

  // Wallet state (initial)
  walletAddress: null,
  walletBalance: null,
  isWalletConnected: false,

  // Guest data arrays
  guestSaves: [],
  guestPredictionDrafts: [],
  guestCreateDraft: null,

  // TTL timestamps (undefined initially)
  activePredictionsExpiry: undefined,
  savedMarketsExpiry: undefined,
  createDraftExpiry: undefined,

  preferences: {
    theme: 'dark' as const,
    tutorialCompleted: false,
  },
  recentActivity: [] as RecentActivity[],
};

export const createUserSlice: StateCreator<UserState> = (set) => ({
  ...initialState,

  setUser: (user) =>
    set((state) => ({
      ...state,
      ...user,
    })),

  updateBalance: (amount) =>
    set((state) => ({
      balance: state.balance + amount,
    })),

  incrementPredictions: () =>
    set((state) => {
      const newTotal = state.totalPredictions + 1;
      const accuracy = newTotal > 0 ? Math.round((state.correctPredictions / newTotal) * 100) : 0;
      return {
        totalPredictions: newTotal,
        accuracy,
      };
    }),

  incrementCorrectPredictions: () =>
    set((state) => {
      const newCorrect = state.correctPredictions + 1;
      const accuracy = state.totalPredictions > 0 ? Math.round((newCorrect / state.totalPredictions) * 100) : 0;
      return {
        correctPredictions: newCorrect,
        accuracy,
      };
    }),

  updateStreak: (newStreak) =>
    set(() => ({
      streak: newStreak,
    })),

  addProfit: (profit) =>
    set((state) => ({
      totalProfit: state.totalProfit + profit,
    })),

  unlockAchievement: (achievementId) =>
    set((state) => ({
      unlockedAchievements: state.unlockedAchievements.includes(achievementId)
        ? state.unlockedAchievements
        : [...state.unlockedAchievements, achievementId],
    })),

  updatePreferences: (preferences) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        ...preferences,
      },
    })),

  setTutorialCompleted: () =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        tutorialCompleted: true,
      },
    })),

  addActivity: (activity) =>
    set((state) => {
      const newActivity: RecentActivity = {
        ...activity,
        timestamp: Date.now(),
      };

      // Keep only last 50 activities
      const recentActivity = [newActivity, ...state.recentActivity].slice(0, 50);

      return {
        recentActivity,
      };
    }),

  clearOldActivity: () =>
    set((state) => {
      // Remove activities older than 7 days
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      return {
        recentActivity: state.recentActivity.filter((a) => a.timestamp > sevenDaysAgo),
      };
    }),

  // Demo login (Phase 1) - Uses existing demouser from generated data
  demoLogin: () => {
    set((state: any) => {
      // Store guest data temporarily
      const guestSaves = state.guestSaves || [];
      const guestPredictionDrafts = state.guestPredictionDrafts || [];

      // Union merge: Combine guest saves with user's savedMarketIds
      const existingSaves = state.savedMarketIds || new Set();
      const mergedSaves = new Set([...Array.from(existingSaves), ...guestSaves]);

      // Set authenticated user with merged data
      return {
        isAuthenticated: true,
        id: demoUser?.id || 'user-1',
        username: demoUser?.username || 'demouser',
        balance: 1000.0, // Starting demo balance
        totalPredictions: demoUser?.totalPredictions || 233,
        correctPredictions: demoUser?.totalWins || 156,
        accuracy: demoUser?.accuracy || 67,
        streak: demoUser?.streak || 7,
        totalProfit: 324750,
        unlockedAchievements: demoUser?.unlockedAchievements || ['first-win', 'hot-streak'],
        avatar: demoUser?.avatar,

        // Merge guest saves into savedMarketIds
        savedMarketIds: mergedSaves,

        // TODO Phase 1: Process prediction drafts (auto-place or show resume UI)
        // For now, store them for manual processing
        // guestPredictionDrafts remain for inspection

        // Clear guest data after sync
        guestSaves: [],
        guestPredictionDrafts: [],
        guestCreateDraft: null,

        // Clear TTL timestamps
        activePredictionsExpiry: undefined,
        savedMarketsExpiry: undefined,
        createDraftExpiry: undefined,
      };
    });
  },

  // Sync guest data on login (explicit call if needed)
  syncGuestData: () =>
    set((state: any) => {
      const guestSaves = state.guestSaves || [];
      const existingSaves = state.savedMarketIds || new Set();

      // Union merge
      const mergedSaves = new Set([...Array.from(existingSaves), ...guestSaves]);

      // Phase 1: Merge guest data
      // TODO Phase 2: Sync to Supabase

      return {
        savedMarketIds: mergedSaves,
        guestSaves: [],
        guestPredictionDrafts: [],
        guestCreateDraft: null,
        // Clear TTL timestamps
        activePredictionsExpiry: undefined,
        savedMarketsExpiry: undefined,
        createDraftExpiry: undefined,
      };
    }),

  // Clear expired guest data (called on rehydration)
  clearExpiredGuestData: () =>
    set((state) => {
      const now = Date.now();
      const updates: Partial<UserState> = {};

      if (state.activePredictionsExpiry && now > state.activePredictionsExpiry) {
        updates.guestPredictionDrafts = [];
        updates.activePredictionsExpiry = undefined;
      }

      if (state.savedMarketsExpiry && now > state.savedMarketsExpiry) {
        updates.guestSaves = [];
        updates.savedMarketsExpiry = undefined;
      }

      if (state.createDraftExpiry && now > state.createDraftExpiry) {
        updates.guestCreateDraft = null;
        updates.createDraftExpiry = undefined;
      }

      if (Object.keys(updates).length > 0) {
        return updates;
      }

      return state;
    }),

  logout: () =>
    set(() => ({
      ...initialState, // Reset to guest mode
    })),

  resetUser: () => set(initialState),

  // Wallet actions
  setWalletAddress: (address) => set({ walletAddress: address }),

  setWalletBalance: (balance) => set({ walletBalance: balance }),

  connectWallet: (address) => set({
    walletAddress: address,
    isWalletConnected: true
  }),

  disconnectWallet: () => set({
    walletAddress: null,
    walletBalance: null,
    isWalletConnected: false
  }),
});
