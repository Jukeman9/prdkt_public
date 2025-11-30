import { StateCreator } from 'zustand';

export interface CreateMarketState {
  // Form draft data (persisted to localStorage)
  questionDraft: string;
  selectedTierId: string;
  extractedDate: string | null;
  lastSavedAt: number | null;

  // Actions
  setQuestionDraft: (question: string) => void;
  setSelectedTier: (tierId: string) => void;
  setExtractedDate: (date: string | null) => void;
  clearDraft: () => void;
}

const initialState = {
  questionDraft: '',
  selectedTierId: 'mid-liquidity', // Default to $100 (POPULAR)
  extractedDate: null,
  lastSavedAt: null,
};

export const createCreateMarketSlice: StateCreator<CreateMarketState> = (set) => ({
  ...initialState,

  setQuestionDraft: (question) =>
    set({
      questionDraft: question,
      lastSavedAt: Date.now(),
    }),

  setSelectedTier: (tierId) =>
    set({
      selectedTierId: tierId,
      lastSavedAt: Date.now(),
    }),

  setExtractedDate: (date) =>
    set({
      extractedDate: date,
      lastSavedAt: Date.now(),
    }),

  clearDraft: () =>
    set({
      ...initialState,
      lastSavedAt: null,
    }),
});
