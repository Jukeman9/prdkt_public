'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface UserAvatarProps {
  username: string;
  imageUrl?: string;
  size?: AvatarSize;
  className?: string;
  showRing?: boolean;
  variant?: 'default' | 'gradient-glow';
}

const sizeClasses: Record<AvatarSize, { avatar: string; text: string }> = {
  sm: { avatar: 'w-8 h-8', text: 'text-xs' },
  md: { avatar: 'w-12 h-12', text: 'text-base' },
  lg: { avatar: 'w-20 h-20', text: 'text-2xl' },
  xl: { avatar: 'w-28 h-28', text: 'text-3xl' },
};

// Generate consistent color based on username
function getUsernameColor(username: string): string {
  const colors = [
    'from-neon-cyan to-neon-blue',
    'from-neon-lime to-green-500',
    'from-neon-purple to-purple-600',
    'from-neon-pink to-pink-600',
    'from-orange-500 to-red-500',
    'from-blue-500 to-cyan-500',
  ];

  // Simple hash function for username
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

export function UserAvatar({
  username,
  imageUrl,
  size = 'md',
  className,
  showRing = false,
  variant = 'default',
}: UserAvatarProps) {
  const initial = username.charAt(0).toUpperCase();
  const gradientClass = getUsernameColor(username);

  return (
    <Avatar
      className={cn(
        sizeClasses[size].avatar,
        showRing && variant === 'default' && 'ring-2 ring-neon-cyan/50 ring-offset-2 ring-offset-background',
        variant === 'gradient-glow' && [
          'shadow-glow-purple-lg',
          'hover:shadow-[0_0_50px_rgba(var(--shadow-neon-purple)_/_0.8)]',
        ],
        'transition-all duration-200 hover:scale-105',
        className
      )}
    >
      {imageUrl && <AvatarImage src={imageUrl} alt={`@${username}`} />}
      <AvatarFallback
        className={cn(
          'bg-gradient-to-br',
          gradientClass,
          'text-white font-bold',
          sizeClasses[size].text
        )}
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
