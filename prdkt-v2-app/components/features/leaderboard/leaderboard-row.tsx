'use client';

import { memo, useMemo } from 'react';
import { LeaderboardUser } from '@/lib/api/mock/data';
import { ClickableAvatar } from '@/components/ui/clickable-avatar';
import { ClickableUsername } from '@/components/ui/clickable-username';
import { formatProfit } from '@/lib/utils/format-profit';

interface LeaderboardRowProps {
  user: LeaderboardUser;
  rank: number;
  period: 'today' | 'week' | 'all-time';
}

function LeaderboardRowComponent({ user, rank, period }: LeaderboardRowProps) {
  // Calculate period-based profit
  const profit = useMemo(() => {
    switch (period) {
      case 'today':
        return user.todayProfit;
      case 'week':
        return user.weekProfit;
      case 'all-time':
        return user.allTimeProfit;
      default:
        return user.allTimeProfit;
    }
  }, [period, user]);

  // Format profit display
  const formattedProfit = useMemo(() => formatProfit(profit), [profit]);

  // Memoize styling calculations
  const rankNumberStyle = useMemo(() => {
    // Ranks 1-3: Gradient text (purple to cyan, matching stats cards)
    if (rank <= 2) {
      return 'bg-gradient-to-r from-neon-purple to-neon-cyan bg-clip-text text-transparent';
    }
    // Ranks 4+: White text
    return 'text-text-primary';
  }, [rank]);

  const rankNumber = useMemo(() => rank + 1, [rank]);

  const containerClass = useMemo(() => {
    // Base gradient: seamless transition from surface to background (left-to-right)
    const baseClasses = 'bg-gradient-to-r from-surface to-background';

    // Medal borders for top 3 places (2px)
    let borderClass = 'border-2';
    if (rank === 0) {
      borderClass += ' border-medal-gold';
    } else if (rank === 1) {
      borderClass += ' border-medal-silver';
    } else if (rank === 2) {
      borderClass += ' border-medal-bronze';
    } else {
      borderClass = 'border border-border-default';
    }

    // Current user: add cyan ring highlight (in addition to any medal border)
    if (user.isCurrentUser) {
      return `${baseClasses} ${borderClass} ring-2 ring-neon-cyan/50`;
    }

    return `${baseClasses} ${borderClass}`;
  }, [user.isCurrentUser, rank]);

  return (
    <div
      className={`relative rounded-xl p-3 min-h-[64px] transition-all ${containerClass}`}
      role="listitem"
      aria-label={`${user.username}, rank ${rank + 1}, ${user.accuracy}% accuracy, ${formattedProfit} profit`}
      data-current-user={user.isCurrentUser ? 'true' : undefined}
    >
      <div className="flex items-center gap-2">
        {/* Rank Badge */}
        <div
          className="w-10 h-10 flex items-center justify-center font-bold text-xl flex-shrink-0"
          aria-label={`Rank ${rank + 1}`}
        >
          <span className={rankNumberStyle}>{rankNumber}</span>
        </div>

        {/* User Info */}
        <div className="flex-grow-0 flex-shrink min-w-0">
          <div className="flex items-center gap-2">
            <ClickableAvatar username={user.username} imageUrl={user.avatar} size="sm" />
            <div className="min-w-0">
              <div className="font-black flex items-center gap-2 truncate">
                <ClickableUsername username={user.username} showAtSign={true} />
                {user.isCurrentUser && <span className="text-xs flex-shrink-0">(You)</span>}
              </div>
              <div className="text-xs text-text-tertiary mt-1 truncate">
                {user.wins} wins • {user.accuracy}% accuracy
              </div>
            </div>
          </div>
        </div>

        {/* Profit Display */}
        <div className="text-right flex-shrink-0 ml-auto">
          <div className="text-xl font-bold text-neon-lime">{formattedProfit}</div>
        </div>
      </div>
    </div>
  );
}

// Export memoized version
export const LeaderboardRow = memo(LeaderboardRowComponent, (prevProps, nextProps) => {
  return (
    prevProps.user.id === nextProps.user.id &&
    prevProps.user.todayProfit === nextProps.user.todayProfit &&
    prevProps.user.weekProfit === nextProps.user.weekProfit &&
    prevProps.user.allTimeProfit === nextProps.user.allTimeProfit &&
    prevProps.user.accuracy === nextProps.user.accuracy &&
    prevProps.user.isCurrentUser === nextProps.user.isCurrentUser &&
    prevProps.rank === nextProps.rank &&
    prevProps.period === nextProps.period
  );
});

LeaderboardRow.displayName = 'LeaderboardRow';
