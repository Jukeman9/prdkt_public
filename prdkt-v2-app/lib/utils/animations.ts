/**
 * Animation configurations for PRDKT v2.0
 *
 * Following improved-design.md animation specifications:
 * - 150ms micro-interactions
 * - 300ms page transitions
 * - Spring physics for natural movement
 * - 60fps target
 */

// Helper function to get CSS variable values
function getCSSVariable(name: string): string {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Timing constants
export const ANIMATION_DURATIONS = {
  micro: 150,      // Micro-interactions (button press, etc.)
  standard: 300,   // Standard transitions (card swipe, navigation)
  slow: 500,       // Slow animations (modals, overlays)
} as const;

// Swipe thresholds
export const SWIPE_THRESHOLDS = {
  navigation: 150,   // Vertical swipe for navigation
  social: 50,        // Horizontal swipe for social features
  velocity: 0.5,     // Minimum velocity for swipe detection
} as const;

// Spring configurations for Framer Motion
export const SPRING_CONFIGS = {
  // Default spring - balanced
  default: {
    type: 'spring' as const,
    stiffness: 400,
    damping: 30,
  },

  // Bouncy spring - for playful interactions
  bouncy: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 20,
  },

  // Snappy spring - quick response
  snappy: {
    type: 'spring' as const,
    stiffness: 600,
    damping: 35,
  },

  // Smooth spring - gentle motion
  smooth: {
    type: 'spring' as const,
    stiffness: 200,
    damping: 25,
  },
} as const;

// Card animation variants
export const cardVariants = {
  // Entering from below (next card)
  enter: (direction: 'up' | 'down') => ({
    y: direction === 'up' ? 1000 : -1000,
    opacity: 0,
    scale: 0.95,
  }),

  // Center position (active card)
  center: {
    y: 0,
    opacity: 1,
    scale: 1,
    zIndex: 3,
  },

  // Exiting (swiped card)
  exit: (direction: 'up' | 'down') => ({
    y: direction === 'up' ? -1000 : 1000,
    opacity: 0,
    scale: 0.95,
  }),

  // Background cards (stacked behind)
  background: (index: number) => ({
    scale: 1 - index * 0.05, // 0.95, 0.9, etc.
    y: index * 10, // Slight vertical offset
    opacity: 1 - index * 0.2, // Fade out
    zIndex: 3 - index,
  }),
};

// Page transition variants
export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: {
    duration: ANIMATION_DURATIONS.standard / 1000, // Convert to seconds
    ease: [0.4, 0, 0.2, 1], // Custom easing
  },
};

// Button press animation
export const buttonPress = {
  whileTap: { scale: 0.95 },
  whileHover: { scale: 1.05 },
  transition: SPRING_CONFIGS.snappy,
};

// Swipe drag configuration
export const swipeDragConfig = {
  // Vertical drag for navigation
  vertical: {
    drag: 'y' as const,
    dragConstraints: { top: 0, bottom: 0 },
    dragElastic: 0.2,
    dragTransition: {
      bounceStiffness: 600,
      bounceDamping: 30,
    },
  },

  // Horizontal drag for social
  horizontal: {
    drag: 'x' as const,
    dragConstraints: { left: 0, right: 0 },
    dragElastic: 0.2,
    dragTransition: {
      bounceStiffness: 600,
      bounceDamping: 30,
    },
  },
};

// Glow pulse animation (for badges, avatars)
const cyanRGB = getCSSVariable('--shadow-neon-cyan');
export const glowPulse = {
  animate: {
    boxShadow: [
      `0 0 20px rgba(${cyanRGB} / 0.3)`,
      `0 0 40px rgba(${cyanRGB} / 0.5)`,
      `0 0 20px rgba(${cyanRGB} / 0.3)`,
    ],
  },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

// Success/Win animation
export const successAnimation = {
  initial: { scale: 0, rotate: -180 },
  animate: { scale: 1, rotate: 0 },
  transition: {
    type: 'spring',
    duration: 0.6,
    bounce: 0.5,
  },
};

// Loading skeleton shimmer
export const shimmerAnimation = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
  },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'linear',
  },
};

// Helper function to determine swipe direction
export function getSwipeDirection(
  deltaX: number,
  deltaY: number,
  velocity: { x: number; y: number }
): 'up' | 'down' | 'left' | 'right' | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  const isVertical = absY > absX;

  // Check velocity first for quick swipes
  if (Math.abs(velocity.y) > Math.abs(velocity.x)) {
    if (Math.abs(velocity.y) > SWIPE_THRESHOLDS.velocity) {
      return velocity.y < 0 ? 'up' : 'down';
    }
  } else {
    if (Math.abs(velocity.x) > SWIPE_THRESHOLDS.velocity) {
      return velocity.x < 0 ? 'left' : 'right';
    }
  }

  // Check distance threshold
  if (isVertical) {
    if (absY > SWIPE_THRESHOLDS.navigation) {
      return deltaY < 0 ? 'up' : 'down';
    }
  } else {
    if (absX > SWIPE_THRESHOLDS.social) {
      return deltaX < 0 ? 'left' : 'right';
    }
  }

  return null;
}
