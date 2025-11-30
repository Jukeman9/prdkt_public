'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ClickableUsernameProps {
  username: string;
  className?: string;
  showAtSign?: boolean; // Optionally prepend @ symbol
}

/**
 * ClickableUsername - Renders @username as clickable link
 *
 * Navigates to /users/[username] on click.
 * Matches existing text styling (font-bold, text-white, etc.)
 * Supports optional className prop for custom styling.
 */
export function ClickableUsername({
  username,
  className,
  showAtSign = true,
}: ClickableUsernameProps) {
  // Handle edge case: undefined or empty username
  if (!username) {
    return <span className={cn('text-text-secondary', className)}>Unknown</span>;
  }

  return (
    <Link
      href={`/users/${username}`}
      className={cn(
        'font-bold text-white transition-colors duration-150',
        'hover:text-neon-cyan hover:underline',
        'focus-visible:text-neon-cyan focus-visible:underline focus-visible:outline-none',
        className
      )}
      aria-label={`View ${username}'s profile`}
    >
      {showAtSign && '@'}
      {username}
    </Link>
  );
}
