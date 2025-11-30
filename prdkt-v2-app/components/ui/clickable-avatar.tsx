'use client';

import Link from 'next/link';
import { UserAvatar, type AvatarSize } from '@/components/features/user-avatar';

interface ClickableAvatarProps {
  username: string;
  imageUrl?: string;
  size?: AvatarSize;
  variant?: 'default' | 'gradient-glow';
  showRing?: boolean;
  className?: string;
}

/**
 * ClickableAvatar - Wraps UserAvatar with Next.js Link
 *
 * Navigates to /users/[username] on click.
 * Matches UserAvatar API for easy drop-in replacement.
 * Preserves all UserAvatar props (size, variant, etc.)
 */
export function ClickableAvatar({
  username,
  imageUrl,
  size = 'md',
  variant = 'default',
  showRing = false,
  className,
}: ClickableAvatarProps) {
  // Handle edge case: undefined or empty username
  if (!username) {
    return (
      <UserAvatar
        username="?"
        size={size}
        variant={variant}
        showRing={showRing}
        className={className}
      />
    );
  }

  return (
    <Link
      href={`/users/${username}`}
      className="inline-block transition-transform duration-150 hover:scale-105"
      aria-label={`View ${username}'s profile`}
    >
      <UserAvatar
        username={username}
        imageUrl={imageUrl}
        size={size}
        variant={variant}
        showRing={showRing}
        className={className}
      />
    </Link>
  );
}
