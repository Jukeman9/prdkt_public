'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';

const TUTORIAL_STORAGE_KEY = 'prdkt_tutorial_completed';

/**
 * Tutorial hook for first-time user onboarding
 *
 * Manages tutorial state with localStorage persistence + Zustand sync
 * Tutorial only shows on mobile devices on first login
 */
export function useTutorial() {
  const [showTutorial, setShowTutorial] = useState(false);
  const tutorialCompleted = useStore((state) => state.preferences.tutorialCompleted);
  const setTutorialCompleted = useStore((state) => state.setTutorialCompleted);

  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;

    // Check if mobile device
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!isMobile) return;

    // Check localStorage first (persisted state)
    const hasCompletedTutorial = localStorage.getItem(TUTORIAL_STORAGE_KEY) === 'true';

    // If not completed in localStorage, check Zustand store
    if (!hasCompletedTutorial && !tutorialCompleted) {
      // Show tutorial after short delay for better UX
      const timer = setTimeout(() => {
        setShowTutorial(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [tutorialCompleted]);

  /**
   * Dismiss tutorial and mark as completed
   * Updates both localStorage and Zustand store
   */
  const dismissTutorial = () => {
    setShowTutorial(false);

    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, 'true');
    }

    // Update Zustand store
    setTutorialCompleted();
  };

  /**
   * Reset tutorial (for testing/demo purposes)
   * Clears both localStorage and Zustand store
   */
  const resetTutorial = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TUTORIAL_STORAGE_KEY);
      setShowTutorial(true);
    }
  };

  return {
    showTutorial,
    dismissTutorial,
    resetTutorial,
  };
}
