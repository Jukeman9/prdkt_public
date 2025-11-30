/**
 * Keyboard navigation hook for accessibility
 * Enables keyboard shortcuts for main app actions
 */

import { useEffect } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  action: () => void;
  description: string;
}

interface UseKeyboardNavigationOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
}

export function useKeyboardNavigation({ shortcuts, enabled = true }: UseKeyboardNavigationOptions) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const matchedShortcut = shortcuts.find((shortcut) => {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
        const shiftMatches = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatches = shortcut.alt ? event.altKey : !event.altKey;
        const metaMatches = shortcut.meta ? event.metaKey : !event.metaKey;

        return keyMatches && ctrlMatches && shiftMatches && altMatches && metaMatches;
      });

      if (matchedShortcut) {
        event.preventDefault();
        matchedShortcut.action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, enabled]);
}

/**
 * Predefined keyboard shortcuts for PRDKT app
 */
export const APP_KEYBOARD_SHORTCUTS = {
  // Navigation
  goToFeed: { key: '1', ctrl: true, description: 'Go to Feed' },
  goToDiscover: { key: '2', ctrl: true, description: 'Go to Discover' },
  goToCreate: { key: '3', ctrl: true, description: 'Go to Create' },
  goToLeaderboard: { key: '4', ctrl: true, description: 'Go to Leaderboard' },
  goToProfile: { key: '5', ctrl: true, description: 'Go to Profile' },

  // Card navigation (alternative to swipe)
  nextCard: { key: 'ArrowDown', description: 'Next prediction' },
  previousCard: { key: 'ArrowUp', description: 'Previous prediction' },

  // Prediction actions
  predictYes: { key: ' ', description: 'Select YES (then confirm)' }, // Space
  predictNo: { key: 'n', description: 'Select NO (then confirm)' },
  confirmPrediction: { key: 'Enter', description: 'Confirm prediction' },

  // Modal controls
  closeModal: { key: 'Escape', description: 'Close modal' },

  // Additional
  openComments: { key: 'ArrowRight', description: 'Open comments' },
  viewProfile: { key: 'ArrowLeft', description: 'View creator profile' },
  toggleBookmark: { key: 'b', description: 'Bookmark market' },
  shareMarket: { key: 's', description: 'Share market' },
};
