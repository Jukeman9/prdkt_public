'use client';

/**
 * Global keyboard shortcuts provider
 * Enables keyboard navigation throughout the app
 */

import { useRouter } from 'next/navigation';
import { useKeyboardNavigation, type KeyboardShortcut } from '@/lib/hooks/use-keyboard-navigation';

export function KeyboardShortcutsProvider() {
  const router = useRouter();

  const shortcuts: KeyboardShortcut[] = [
    // Navigation shortcuts (Ctrl+1-5)
    {
      key: '1',
      ctrl: true,
      action: () => router.push('/feed'),
      description: 'Go to Home Feed',
    },
    {
      key: '2',
      ctrl: true,
      action: () => router.push('/discover'),
      description: 'Go to Discover',
    },
    {
      key: '3',
      ctrl: true,
      action: () => router.push('/create'),
      description: 'Go to Create',
    },
    {
      key: '4',
      ctrl: true,
      action: () => router.push('/top'),
      description: 'Go to Leaderboard',
    },
    {
      key: '5',
      ctrl: true,
      action: () => router.push('/profile'),
      description: 'Go to Profile',
    },
  ];

  useKeyboardNavigation({ shortcuts });

  return null; // This component doesn't render anything
}
