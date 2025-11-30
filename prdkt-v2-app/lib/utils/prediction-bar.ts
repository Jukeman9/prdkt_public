/**
 * Prediction bar opacity utilities
 * Calculates dynamic opacity based on distance from 50% midpoint
 */

interface OpacityStop {
  progress: number; // Distance from center (0-50)
  opacity: number;  // Opacity value (0-1)
}

/**
 * Opacity progression stops
 * Based on bar width/fill percentage (0-100)
 * Wider bars = higher opacity = more confident/visible
 */
const OPACITY_STOPS: OpacityStop[] = [
  { progress: 0, opacity: 0.15 },   // 0% width → very faint
  { progress: 12, opacity: 0.35 },  // 12% width
  { progress: 30, opacity: 0.60 },  // 30% width
  { progress: 40, opacity: 0.80 },  // 40% width
  { progress: 80, opacity: 1.00 },  // 80% width → fully visible
];

/**
 * Calculate bar opacity based on bar width
 * @param barWidth - Width of the bar as percentage (0-100)
 * @returns Opacity value (0-1)
 */
export function calculateBarOpacity(barWidth: number): number {
  // Handle edge cases
  if (barWidth >= 80) return 1.0;
  if (barWidth <= 0) return 0.15;

  // Find surrounding stops for interpolation
  let lowerStop = OPACITY_STOPS[0];
  let upperStop = OPACITY_STOPS[OPACITY_STOPS.length - 1];

  for (let i = 0; i < OPACITY_STOPS.length - 1; i++) {
    if (barWidth >= OPACITY_STOPS[i].progress && barWidth <= OPACITY_STOPS[i + 1].progress) {
      lowerStop = OPACITY_STOPS[i];
      upperStop = OPACITY_STOPS[i + 1];
      break;
    }
  }

  // Linear interpolation between stops
  const widthRange = upperStop.progress - lowerStop.progress;
  if (widthRange === 0) return lowerStop.opacity;

  const opacityRange = upperStop.opacity - lowerStop.opacity;
  const widthRatio = (barWidth - lowerStop.progress) / widthRange;
  const interpolatedOpacity = lowerStop.opacity + (opacityRange * widthRatio);

  // Clamp to valid range
  return Math.max(0, Math.min(1, interpolatedOpacity));
}

/**
 * Format percentage for CSS
 */
export function formatPercent(value: number): string {
  return `${Math.max(0, Math.min(100, value))}%`;
}

/**
 * Get human-readable opacity description for debugging
 */
export function getOpacityDescription(opacity: number): string {
  if (opacity >= 0.9) return 'fully opaque';
  if (opacity >= 0.7) return 'mostly opaque';
  if (opacity >= 0.4) return 'semi-transparent';
  return 'very transparent';
}
