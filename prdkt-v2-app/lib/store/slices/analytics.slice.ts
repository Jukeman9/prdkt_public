import { StateCreator } from 'zustand';

export interface ScreenTime {
  screen: string;
  startTime: number;
  duration: number;
}

export interface UserEngagement {
  swipeCount: number;
  predictionCount: number;
  marketCreationCount: number;
  profileViewCount: number;
  shareCount: number;
}

export interface PredictionPattern {
  preferredCategories: Record<string, number>;
  averageStake: number;
  preferredPosition: 'YES' | 'NO' | 'BALANCED';
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
}

export interface ConversionFunnel {
  marketViews: number;
  predictionModalOpens: number;
  predictionConfirmations: number;
  predictionCompletions: number;
}

export interface AnalyticsState {
  // Engagement metrics
  engagement: UserEngagement;

  // Screen time tracking
  screenTimes: ScreenTime[];
  currentScreen: string | null;
  currentScreenStartTime: number | null;

  // Prediction patterns
  predictionPatterns: PredictionPattern;

  // Conversion funnel
  conversionFunnel: ConversionFunnel;

  // Session data
  sessionStartTime: number;
  sessionDuration: number;

  // Actions
  trackSwipe: () => void;
  trackPrediction: (category: string, stake: number, position: 'YES' | 'NO') => void;
  trackMarketCreation: () => void;
  trackProfileView: () => void;
  trackShare: () => void;
  startScreenTime: (screen: string) => void;
  endScreenTime: () => void;
  trackFunnelStep: (step: keyof ConversionFunnel) => void;
  getSessionDuration: () => number;
  resetAnalytics: () => void;
}

const initialState = {
  engagement: {
    swipeCount: 0,
    predictionCount: 0,
    marketCreationCount: 0,
    profileViewCount: 0,
    shareCount: 0,
  },
  screenTimes: [],
  currentScreen: null,
  currentScreenStartTime: null,
  predictionPatterns: {
    preferredCategories: {},
    averageStake: 0,
    preferredPosition: 'BALANCED' as const,
    timeOfDay: 'afternoon' as const,
  },
  conversionFunnel: {
    marketViews: 0,
    predictionModalOpens: 0,
    predictionConfirmations: 0,
    predictionCompletions: 0,
  },
  sessionStartTime: Date.now(),
  sessionDuration: 0,
};

export const createAnalyticsSlice: StateCreator<AnalyticsState> = (set, get) => ({
  ...initialState,

  trackSwipe: () =>
    set((state) => ({
      engagement: {
        ...state.engagement,
        swipeCount: state.engagement.swipeCount + 1,
      },
    })),

  trackPrediction: (category, stake, position) =>
    set((state) => {
      const newPredictionCount = state.engagement.predictionCount + 1;
      const currentAvgStake = state.predictionPatterns.averageStake;
      const newAvgStake = (currentAvgStake * (newPredictionCount - 1) + stake) / newPredictionCount;

      // Update category preference
      const categoryCount = state.predictionPatterns.preferredCategories[category] || 0;
      const updatedCategories = {
        ...state.predictionPatterns.preferredCategories,
        [category]: categoryCount + 1,
      };

      // Calculate preferred position (simple logic for demo)
      const yesCount = position === 'YES' ? 1 : 0;
      const noCount = position === 'NO' ? 1 : 0;
      const totalPredictions = newPredictionCount;
      const yesPercent = (yesCount / totalPredictions) * 100;
      const preferredPosition =
        yesPercent > 60 ? 'YES' : yesPercent < 40 ? 'NO' : 'BALANCED';

      // Determine time of day
      const hour = new Date().getHours();
      const timeOfDay =
        hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';

      return {
        engagement: {
          ...state.engagement,
          predictionCount: newPredictionCount,
        },
        predictionPatterns: {
          preferredCategories: updatedCategories,
          averageStake: newAvgStake,
          preferredPosition,
          timeOfDay,
        },
      };
    }),

  trackMarketCreation: () =>
    set((state) => ({
      engagement: {
        ...state.engagement,
        marketCreationCount: state.engagement.marketCreationCount + 1,
      },
    })),

  trackProfileView: () =>
    set((state) => ({
      engagement: {
        ...state.engagement,
        profileViewCount: state.engagement.profileViewCount + 1,
      },
    })),

  trackShare: () =>
    set((state) => ({
      engagement: {
        ...state.engagement,
        shareCount: state.engagement.shareCount + 1,
      },
    })),

  startScreenTime: (screen) =>
    set((state) => {
      // End previous screen time if exists
      if (state.currentScreen && state.currentScreenStartTime) {
        const duration = Date.now() - state.currentScreenStartTime;
        const screenTime: ScreenTime = {
          screen: state.currentScreen,
          startTime: state.currentScreenStartTime,
          duration,
        };

        return {
          screenTimes: [...state.screenTimes, screenTime],
          currentScreen: screen,
          currentScreenStartTime: Date.now(),
        };
      }

      return {
        currentScreen: screen,
        currentScreenStartTime: Date.now(),
      };
    }),

  endScreenTime: () =>
    set((state) => {
      if (!state.currentScreen || !state.currentScreenStartTime) {
        return state;
      }

      const duration = Date.now() - state.currentScreenStartTime;
      const screenTime: ScreenTime = {
        screen: state.currentScreen,
        startTime: state.currentScreenStartTime,
        duration,
      };

      return {
        screenTimes: [...state.screenTimes, screenTime],
        currentScreen: null,
        currentScreenStartTime: null,
      };
    }),

  trackFunnelStep: (step) =>
    set((state) => ({
      conversionFunnel: {
        ...state.conversionFunnel,
        [step]: state.conversionFunnel[step] + 1,
      },
    })),

  getSessionDuration: () => {
    const state = get();
    return Date.now() - state.sessionStartTime;
  },

  resetAnalytics: () => set({ ...initialState, sessionStartTime: Date.now() }),
});
