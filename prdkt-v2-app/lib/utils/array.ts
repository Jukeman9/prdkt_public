/**
 * Array utility functions
 */

/**
 * Fisher-Yates shuffle algorithm
 * Randomly shuffles array elements with uniform distribution
 *
 * @param array - Array to shuffle
 * @returns New shuffled array (does not mutate original)
 *
 * @example
 * const numbers = [1, 2, 3, 4, 5];
 * const shuffled = shuffleArray(numbers);
 * // shuffled might be: [3, 1, 5, 2, 4]
 * // original array unchanged
 */
export function shuffleArray<T>(array: T[]): T[] {
  // Create copy to avoid mutating original
  const shuffled = [...array];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}
