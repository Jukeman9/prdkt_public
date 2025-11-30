'use client';

import { motion, AnimatePresence } from 'framer-motion';

/**
 * AnimatedNumber Component
 *
 * Displays a number with slot machine-style slide-up animation when value changes.
 * Each digit animates individually like a real slot machine.
 * Non-digit characters (decimals, suffixes) remain static.
 *
 * @example
 * ```tsx
 * <AnimatedNumber value="1.2K" className="text-white font-bold" />
 * ```
 */

interface AnimatedNumberProps {
  /** The value to display (can be number or formatted string like "1.2K") */
  value: string | number;
  /** Optional className for styling */
  className?: string;
  /** Animation duration in milliseconds (default: 400ms) */
  duration?: number;
}

export function AnimatedNumber({ value, className = '', duration = 400 }: AnimatedNumberProps) {
  // Convert value to string
  const stringValue = String(value);

  // Split into individual characters
  const characters = stringValue.split('');

  // Check if character is a digit (0-9)
  const isDigit = (char: string) => /\d/.test(char);

  return (
    <div
      className={`relative inline-flex ${className}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {characters.map((char, index) => {
        // If it's a digit, animate it
        if (isDigit(char)) {
          return (
            <div key={index} className="relative inline-block overflow-hidden h-[1.2em]">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={`${index}-${char}`}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{
                    duration: duration / 1000,
                    ease: [0.4, 0.0, 0.2, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </div>
          );
        }

        // Non-digits (decimal points, K, M, etc.) don't animate
        return (
          <span key={index} className="inline-block">
            {char}
          </span>
        );
      })}
    </div>
  );
}
