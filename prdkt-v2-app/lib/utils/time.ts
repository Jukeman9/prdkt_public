import { intervalToDuration } from 'date-fns';

/**
 * Calculate time remaining in milliseconds
 * Returns 0 if time expired (prevents negative countdown)
 */
export function getTimeRemaining(endTime: Date | string): number {
  const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
  const now = new Date();
  const remaining = end.getTime() - now.getTime();
  return Math.max(0, remaining); // Never negative
}

/**
 * Format time remaining to end date as 2-unit countdown
 * Examples: "0m 45s", "45m 30s", "5h 30m", "2d 4h", "1m 15d", "1y 3m"
 */
export function formatCountdown(endTime: Date | string): string {
  const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
  const now = new Date();

  // Handle expired market
  if (end <= now) return '0m 0s';

  // Calculate duration using date-fns
  const duration = intervalToDuration({ start: now, end });

  // Extract time units
  const { years = 0, months = 0, days = 0, hours = 0, minutes = 0, seconds = 0 } = duration;

  // Format based on largest unit (2 units max)
  if (years > 0) return `${years}Y ${months}M`;
  if (months > 0) return `${months}M ${days}d`;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `0m ${seconds}s`; // Under 1 minute
}
