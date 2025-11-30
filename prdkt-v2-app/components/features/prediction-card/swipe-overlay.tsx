/**
 * Swipe Overlay Component - Visual feedback during swipe gestures
 *
 * Displays direction indicators when user swipes:
 * - Up: "Next" indicator
 * - Down: "Refresh" indicator
 * - Left: "Profile" indicator
 * - Right: "Comments" indicator
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, User, MessageCircle, RefreshCw } from 'lucide-react';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right' | null;

interface SwipeOverlayProps {
  direction: SwipeDirection;
  progress: number; // 0-1, based on swipe distance
}

export function SwipeOverlay({ direction, progress }: SwipeOverlayProps) {
  if (!direction || progress === 0) {
    return null;
  }

  // Opacity increases with swipe progress
  const opacity = Math.min(progress * 0.7, 0.7);

  // Get icon and label based on direction
  const getSwipeContent = () => {
    switch (direction) {
      case 'up':
        return {
          icon: ChevronUp,
          label: 'Next Prediction',
          color: 'cyan',
          position: 'top',
        };
      case 'down':
        return {
          icon: RefreshCw,
          label: 'Refresh Feed',
          color: 'cyan',
          position: 'bottom',
        };
      case 'left':
        return {
          icon: User,
          label: 'Creator Profile',
          color: 'purple',
          position: 'left',
        };
      case 'right':
        return {
          icon: MessageCircle,
          label: 'Comments',
          color: 'blue',
          position: 'right',
        };
      default:
        return null;
    }
  };

  const content = getSwipeContent();
  if (!content) return null;

  const { icon: Icon, label, color, position } = content;

  // Color classes based on direction
  const colorClasses: Record<string, string> = {
    cyan: 'bg-neon-cyan/20 border-neon-cyan/50 text-neon-cyan',
    purple: 'bg-purple-500/20 border-purple-500/50 text-purple-400',
    blue: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
  };

  // Position classes
  const positionClasses: Record<string, string> = {
    top: 'top-20 left-1/2 -translate-x-1/2',
    bottom: 'bottom-24 left-1/2 -translate-x-1/2',
    left: 'left-8 top-1/2 -translate-y-1/2',
    right: 'right-8 top-1/2 -translate-y-1/2',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="absolute inset-0 pointer-events-none z-50"
      >
        {/* Full screen overlay with color tint */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to ${position === 'top' ? 'bottom' : 'top'},
              rgba(var(--shadow-neon-cyan) / ${opacity * 0.1}) 0%,
              transparent 50%)`,
          }}
        />

        {/* Direction indicator */}
        <motion.div
          initial={{ y: position === 'top' ? -20 : position === 'bottom' ? 20 : 0,
                     x: position === 'left' ? -20 : position === 'right' ? 20 : 0 }}
          animate={{ y: 0, x: 0 }}
          className={`
            absolute ${positionClasses[position]}
            ${colorClasses[color]}
            backdrop-blur-md rounded-2xl border-2
            px-6 py-4 flex items-center gap-3
            shadow-lg
          `}
        >
          <Icon className="w-6 h-6" strokeWidth={2.5} />
          <span className="font-bold text-lg whitespace-nowrap">{label}</span>
        </motion.div>

        {/* Progress indicator (optional - shows swipe strength) */}
        {progress > 0.5 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
              <span className="text-white text-xs font-medium">
                Release to {label.toLowerCase()}
              </span>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
