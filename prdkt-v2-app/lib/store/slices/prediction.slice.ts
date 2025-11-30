import { StateCreator } from 'zustand';
import type { Prediction } from '@/lib/types/models';
import { generatedPredictionHistory } from '@/lib/api/mock/generated-data/history';

export interface PredictionState {
  // Active predictions
  activePredictions: Prediction[];
  predictionHistory: Prediction[];

  // Actions
  addPrediction: (prediction: Prediction) => void;
  updatePrediction: (id: string, updates: Partial<Prediction>) => void;
  removePrediction: (id: string) => void;
  clearHistory: () => void;
}

// Load demouser's historical predictions (user-1), but keep active predictions empty
const demoUserHistory = generatedPredictionHistory.filter(p => p.userId === 'user-1');

const initialState = {
  activePredictions: [], // Keep empty as requested by user
  predictionHistory: demoUserHistory,
};

export const createPredictionSlice: StateCreator<PredictionState> = (set) => ({
  ...initialState,

  addPrediction: (prediction) =>
    set((state) => ({
      activePredictions: [...state.activePredictions, prediction],
      predictionHistory: [...state.predictionHistory, prediction],
    })),

  updatePrediction: (id, updates) =>
    set((state) => ({
      activePredictions: state.activePredictions.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
      predictionHistory: state.predictionHistory.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  removePrediction: (id) =>
    set((state) => ({
      activePredictions: state.activePredictions.filter((p) => p.id !== id),
    })),

  clearHistory: () =>
    set(() => ({
      predictionHistory: [],
    })),
});
