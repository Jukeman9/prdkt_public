import { ReactNode } from 'react';
import { BottomNav } from '@/components/features/bottom-nav';
import { SwipeableTabs } from './swipeable-tabs';

interface AppShellProps {
  /**
   * Optional header slot for page-specific headers
   * Examples: balance display, search bar, page title
   * Pass undefined or omit to have no header
   */
  header?: ReactNode;

  /**
   * Main content area - will be scrollable
   * Should contain the page's main content
   */
  children: ReactNode;

  /**
   * Whether to show bottom navigation
   * @default true
   */
  showNav?: boolean;

  /**
   * Whether to enable horizontal swipe navigation between tabs
   * @default true
   */
  enableTabSwipe?: boolean;
}

/**
 * AppShell - Unified layout wrapper for all pages
 *
 * Uses flexbox column layout with proper iOS Safari compatibility:
 * - h-[100vh] h-[100dvh]: Full viewport height with dynamic viewport fallback
 * - flex-none: Fixed-height header and nav
 * - flex-1: Content fills remaining space
 * - overflow-auto + min-h-0: Fixes iOS flexbox scrolling bugs
 *
 * Now includes horizontal swipe navigation between tabs (Instagram-style)
 *
 * @example
 * ```tsx
 * <AppShell header={<FeedHeader />} enableTabSwipe>
 *   <FeedContent />
 * </AppShell>
 * ```
 */
export function AppShell({
  header,
  children,
  showNav = true,
  enableTabSwipe = true
}: AppShellProps) {
  return (
    <div className="flex flex-col h-viewport bg-background">
      {/* Mobile viewport constraint wrapper - centers content on desktop (>768px) at max 430px width */}
      <div className="w-full max-w-[430px] mx-auto flex flex-col h-full bg-background">
        {/* Header - optional, controlled by page */}
        {header && (
          <header className="flex-none border-b border-border-default z-sticky">
            {header}
          </header>
        )}

        {/* Main content - scrollable, fills remaining space */}
        {/* Wrapped with SwipeableTabs for horizontal navigation */}
        {enableTabSwipe ? (
          <SwipeableTabs>
            <main className="flex-1 overflow-auto min-h-0 -webkit-overflow-scrolling-touch no-scrollbar h-full">
              {children}
            </main>
          </SwipeableTabs>
        ) : (
          <main className="flex-1 overflow-auto min-h-0 -webkit-overflow-scrolling-touch no-scrollbar">
            {children}
          </main>
        )}

        {/* Bottom navigation - fixed height with safe area handling */}
        {showNav && <BottomNav />}
      </div>
    </div>
  );
}
