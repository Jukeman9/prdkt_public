import { StateCreator } from 'zustand';

export interface Modal {
  id: string;
  type: 'prediction' | 'win' | 'profile' | 'comments' | 'create' | 'deposit' | 'withdraw';
  data?: Record<string, unknown>;
}

export interface UIState {
  // Modal stack
  modalStack: Modal[];
  currentModal: Modal | null;

  // Auth modal state
  showAuthModal: boolean;
  authPromptReason: 'save_limit' | 'prediction' | 'create' | 'profile' | null;
  authReturnPath: string | null; // Where to redirect after login

  // Modal state restoration after auth (in-memory only, not persisted)
  modalStateBeforeAuth: {
    modalStack: Modal[];
    currentModal: Modal | null;
  } | null;

  // Callback to restore component-level modal state after auth
  restoreComponentModalCallback: (() => void) | null;

  // Loading states per screen
  loadingStates: Record<string, boolean>;

  // Tutorial state
  showTutorial: boolean;
  tutorialCompleted: boolean;

  // Error boundary state
  hasError: boolean;
  errorMessage: string | null;

  // Navigation visibility
  showNavigation: boolean;

  // Actions
  openModal: (modal: Omit<Modal, 'id'>) => void;
  closeModal: () => void;
  closeAllModals: () => void;
  setShowAuthModal: (show: boolean) => void;
  setAuthPromptReason: (reason: 'save_limit' | 'prediction' | 'create' | 'profile' | null) => void;
  setAuthReturnPath: (path: string | null) => void;
  saveModalStateForAuth: () => void;
  restoreModalStateAfterAuth: () => void;
  clearModalStateBackup: () => void;
  setRestoreComponentModalCallback: (callback: (() => void) | null) => void;
  setLoading: (key: string, loading: boolean) => void;
  clearLoading: (key: string) => void;
  setTutorialCompleted: () => void;
  setShowTutorial: (show: boolean) => void;
  setError: (message: string) => void;
  clearError: () => void;
  setNavigationVisible: (visible: boolean) => void;
  resetUI: () => void;
}

const initialState = {
  modalStack: [],
  currentModal: null,
  showAuthModal: false,
  authPromptReason: null,
  authReturnPath: null,
  modalStateBeforeAuth: null,
  restoreComponentModalCallback: null,
  loadingStates: {},
  showTutorial: false,
  tutorialCompleted: false,
  hasError: false,
  errorMessage: null,
  showNavigation: true,
};

export const createUISlice: StateCreator<UIState> = (set) => ({
  ...initialState,

  openModal: (modal) =>
    set((state) => {
      const newModal: Modal = {
        ...modal,
        id: `modal-${Date.now()}-${Math.random()}`,
      };

      return {
        modalStack: [...state.modalStack, newModal],
        currentModal: newModal,
      };
    }),

  closeModal: () =>
    set((state) => {
      const newStack = state.modalStack.slice(0, -1);
      return {
        modalStack: newStack,
        currentModal: newStack.length > 0 ? newStack[newStack.length - 1] : null,
      };
    }),

  closeAllModals: () =>
    set(() => ({
      modalStack: [],
      currentModal: null,
    })),

  setShowAuthModal: (show) =>
    set(() => ({
      showAuthModal: show,
    })),

  setAuthPromptReason: (reason) =>
    set(() => ({
      authPromptReason: reason,
    })),

  setAuthReturnPath: (path) =>
    set(() => ({
      authReturnPath: path,
    })),

  saveModalStateForAuth: () =>
    set((state) => ({
      modalStateBeforeAuth: {
        modalStack: [...state.modalStack],
        currentModal: state.currentModal,
      },
    })),

  restoreModalStateAfterAuth: () =>
    set((state) => {
      // Restore Zustand modal stack
      const updates: Partial<UIState> = {};

      if (state.modalStateBeforeAuth) {
        updates.modalStack = [...state.modalStateBeforeAuth.modalStack];
        updates.currentModal = state.modalStateBeforeAuth.currentModal;
        updates.modalStateBeforeAuth = null;
      }

      // Execute component-level modal restoration callback
      if (state.restoreComponentModalCallback) {
        state.restoreComponentModalCallback();
        updates.restoreComponentModalCallback = null;
      }

      return Object.keys(updates).length > 0 ? updates : state;
    }),

  clearModalStateBackup: () =>
    set(() => ({
      modalStateBeforeAuth: null,
      restoreComponentModalCallback: null,
    })),

  setRestoreComponentModalCallback: (callback) =>
    set(() => ({
      restoreComponentModalCallback: callback,
    })),

  setLoading: (key, loading) =>
    set((state) => ({
      loadingStates: {
        ...state.loadingStates,
        [key]: loading,
      },
    })),

  clearLoading: (key) =>
    set((state) => {
      const { [key]: _, ...rest } = state.loadingStates;
      return {
        loadingStates: rest,
      };
    }),

  setTutorialCompleted: () =>
    set(() => ({
      tutorialCompleted: true,
      showTutorial: false,
    })),

  setShowTutorial: (show) =>
    set(() => ({
      showTutorial: show,
    })),

  setError: (message) =>
    set(() => ({
      hasError: true,
      errorMessage: message,
    })),

  clearError: () =>
    set(() => ({
      hasError: false,
      errorMessage: null,
    })),

  setNavigationVisible: (visible) =>
    set(() => ({
      showNavigation: visible,
    })),

  resetUI: () => set(initialState),
});
