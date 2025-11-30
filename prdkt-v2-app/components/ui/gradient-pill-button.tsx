"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * GradientPillButton Props
 *
 * Reusable purple-to-cyan gradient button component for PRDKT
 * Used for CTAs like "Find Me" on leaderboard and "Show All" on profile
 */
interface GradientPillButtonProps {
  /** Button content (text, icons, etc.) */
  children: React.ReactNode;

  /** Click handler (optional - not needed when wrapped in DialogTrigger) */
  onClick?: () => void;

  /** Additional CSS classes to merge with defaults */
  className?: string;

  /** Full width button (default: true) */
  fullWidth?: boolean;

  /** Optional icon to display (e.g., ChevronDown) */
  icon?: React.ReactNode;

  /** ARIA label for accessibility */
  ariaLabel?: string;

  /** Disabled state */
  disabled?: boolean;
}

/**
 * GradientPillButton Component
 *
 * PRDKT-branded gradient button with purple-to-cyan border (no fill).
 * Features hover scale, glow effects, and active state animations.
 *
 * @example
 * // Simple button
 * <GradientPillButton onClick={handleClick}>
 *   Show All
 * </GradientPillButton>
 *
 * @example
 * // Button with icon
 * <GradientPillButton
 *   onClick={scrollToUser}
 *   icon={<ChevronDown />}
 *   ariaLabel="Jump to your position"
 * >
 *   Find Me
 * </GradientPillButton>
 */
export function GradientPillButton({
  children,
  onClick,
  className,
  fullWidth = true,
  icon,
  ariaLabel,
  disabled = false,
}: GradientPillButtonProps) {
  return (
    <div
      className={cn(
        // Gradient background wrapper (acts as border)
        "p-[2px] rounded-full bg-gradient-to-r from-neon-purple to-neon-cyan",
        fullWidth && "w-full",

        // Disabled state
        disabled && "opacity-50",

        // Custom classes
        className
      )}
    >
      <button
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          // Layout
          "py-3 px-6 rounded-full w-full",

          // Dark background (empty interior, showing app background through)
          "bg-background",

          // Text styling
          "text-text-primary font-bold text-sm",

          // Flexbox for content + icon
          "flex items-center justify-center gap-2",

          // Hover effects
          "hover:scale-[1.02]",
          "hover:shadow-glow-purple-sm",

          // Active (pressed) state
          "active:scale-[0.98]",

          // Transitions
          "transition-all duration-150",

          // Cursor
          "cursor-pointer",

          // Focus state (WCAG 2.1 AA compliant)
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple focus-visible:ring-offset-2 focus-visible:ring-offset-background",

          // Disabled state
          disabled && "cursor-not-allowed pointer-events-none"
        )}
      >
        {children}
        {icon && icon}
      </button>
    </div>
  )
}

// Export displayName for React DevTools
GradientPillButton.displayName = "GradientPillButton"
