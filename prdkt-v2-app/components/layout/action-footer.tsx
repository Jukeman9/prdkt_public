'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ActionFooterProps {
  children: ReactNode;
  className?: string;
}

/**
 * ActionFooter - Fixed action button container for forms
 *
 * Positioned above BottomNav with proper safe area handling.
 * Uses backdrop blur for visual separation from scrolling content.
 *
 * Design Pattern: Sticky Footer (Airbnb, Booking.com, Stripe)
 *
 * @example
 * <ActionFooter>
 *   <div className="flex gap-3">
 *     <Button variant="outline">Back</Button>
 *     <Button variant="gradient">Next</Button>
 *   </div>
 * </ActionFooter>
 */
export function ActionFooter({ children, className }: ActionFooterProps) {
  return (
    <div
      className={cn(
        // Layout
        "fixed left-0 right-0 max-w-[430px] mx-auto",
        // Visual separation
        "border-t border-border-default",
        // Background with blur
        "bg-background/95 backdrop-blur-sm",
        // Spacing
        "px-4 py-3",
        // Z-index (above content, below modals)
        "z-sticky",
        className
      )}
      style={{
        // Position above bottom nav + safe area
        bottom: 'calc(var(--nav-item-size) + env(safe-area-inset-bottom))'
      }}
    >
      {children}
    </div>
  );
}
