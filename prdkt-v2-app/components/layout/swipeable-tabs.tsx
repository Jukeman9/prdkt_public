'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useSwipeable } from 'react-swipeable';
import { ReactNode } from 'react';

interface SwipeableTabsProps {
  children: ReactNode;
}

// Tab order matching bottom navigation
const TAB_ROUTES = ['/feed', '/saves', '/create', '/top', '/profile'];

// Map root path to feed
const normalizeRoute = (path: string): string => {
  return path === '/' ? '/feed' : path;
};

export function SwipeableTabs({ children }: SwipeableTabsProps) {
  const router = useRouter();
  const pathname = usePathname();

  const currentIndex = TAB_ROUTES.indexOf(normalizeRoute(pathname));

  const navigateToTab = (index: number) => {
    if (index >= 0 && index < TAB_ROUTES.length) {
      const direction = index > currentIndex ? 'forward' : 'backward';

      // Set CSS variables for direction-aware animations
      if (typeof document !== 'undefined') {
        if (direction === 'forward') {
          // Swipe left → slide left
          document.documentElement.style.setProperty('--exit-animation', 'slide-out-left');
          document.documentElement.style.setProperty('--enter-animation', 'slide-in-right');
        } else {
          // Swipe right → slide right
          document.documentElement.style.setProperty('--exit-animation', 'slide-out-right');
          document.documentElement.style.setProperty('--enter-animation', 'slide-in-left');
        }
      }

      // Use View Transitions API with fallback
      if (typeof document !== 'undefined' && 'startViewTransition' in document) {
        (document as any).startViewTransition(() => {
          router.push(TAB_ROUTES[index]);
        });
      } else {
        // Fallback: instant navigation for unsupported browsers
        router.push(TAB_ROUTES[index]);
      }
    }
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      // Swipe left = next tab (right in array)
      if (currentIndex < TAB_ROUTES.length - 1) {
        navigateToTab(currentIndex + 1);
      }
    },
    onSwipedRight: () => {
      // Swipe right = previous tab (left in array)
      if (currentIndex > 0) {
        navigateToTab(currentIndex - 1);
      }
    },
    preventScrollOnSwipe: false, // Allow vertical scrolling
    trackMouse: false, // Disable mouse swipe (mobile-only)
    delta: 50, // Minimum swipe distance (50px)
    swipeDuration: 500, // Maximum swipe duration (500ms)
  });

  return (
    <div {...handlers} className="flex-1 overflow-auto min-h-0 h-full">
      {children}
    </div>
  );
}
