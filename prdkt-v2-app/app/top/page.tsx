'use client';

import { useState, useMemo } from 'react';
import { mockLeaderboard } from '@/lib/api/mock/data';
import { generatedPredictionHistory } from '@/lib/api/mock/generated-data/history';
import { generatedUsers } from '@/lib/api/mock/generated-data/users';
import { LeaderboardRow } from '@/components/features/leaderboard/leaderboard-row';
import { Button } from '@/components/ui/button';
import { PrdktTabs } from '@/components/ui/prdkt-tabs';
import { GradientPillButton } from '@/components/ui/gradient-pill-button';
import { AppShell } from '@/components/layout/app-shell';
import { BalanceDisplay } from '@/components/features/balance-display';
import { ChevronDown } from 'lucide-react';
import {
  generateTimeframeLeaderboard,
  type TimeframeType
} from '@/lib/utils/leaderboard-timeframes';
import { useStore } from '@/lib/store';

type Period = 'today' | 'week' | 'all-time';

export default function TopPage() {
  const [period, setPeriod] = useState<Period>('all-time');
  const [showAll, setShowAll] = useState(false);
  const isAuthenticated = useStore(state => state.isAuthenticated);
  const setShowAuthModal = useStore(state => state.setShowAuthModal);
  const setAuthPromptReason = useStore(state => state.setAuthPromptReason);

  // Calculate dynamic leaderboard based on selected period
  const fullLeaderboardData = useMemo(() => {
    // Get all user IDs from the static leaderboard
    const userIds = mockLeaderboard.map(u => u.id);

    // Generate leaderboard for the selected timeframe (this determines ranking)
    const timeframeLeaderboard = generateTimeframeLeaderboard(
      generatedPredictionHistory,
      userIds,
      period as TimeframeType
    );

    // Calculate all timeframe profits for each user
    const allTimeframeLeaderboards = {
      today: generateTimeframeLeaderboard(generatedPredictionHistory, userIds, 'today'),
      week: generateTimeframeLeaderboard(generatedPredictionHistory, userIds, 'week'),
      'all-time': generateTimeframeLeaderboard(generatedPredictionHistory, userIds, 'all-time'),
    };

    // Enrich with user data and all timeframe profits
    const enrichedLeaderboard = timeframeLeaderboard.map(entry => {
      const userData = generatedUsers.find(u => u.id === entry.id);

      // Get profit values for all timeframes
      const todayEntry = allTimeframeLeaderboards.today.find(u => u.id === entry.id);
      const weekEntry = allTimeframeLeaderboards.week.find(u => u.id === entry.id);
      const allTimeEntry = allTimeframeLeaderboards['all-time'].find(u => u.id === entry.id);

      return {
        ...entry,
        username: userData?.username || entry.username,
        avatar: userData?.avatar,
        isCurrentUser: entry.id === 'user-1',
        todayProfit: todayEntry?.allTimeProfit || 0,
        weekProfit: weekEntry?.allTimeProfit || 0,
        allTimeProfit: allTimeEntry?.allTimeProfit || 0,
      };
    });

    // Filter out demo user (user-1) from leaderboard if guest
    const filteredLeaderboard = isAuthenticated
      ? enrichedLeaderboard
      : enrichedLeaderboard.filter(entry => entry.id !== 'user-1');

    return filteredLeaderboard;
  }, [period, isAuthenticated]);

  // Display limited or full leaderboard based on showAll state
  const leaderboardData = useMemo(() => {
    return showAll ? fullLeaderboardData : fullLeaderboardData.slice(0, 15);
  }, [fullLeaderboardData, showAll]);

  // Reset to showing limited results when period changes
  const handlePeriodChange = (newPeriod: Period) => {
    setPeriod(newPeriod);
    setShowAll(false);
  };

  // Toggle between showing all and limited results
  const toggleShowAll = () => {
    setShowAll(prev => !prev);
  };

  // Find current user's percentile
  const currentUser = fullLeaderboardData.find(u => u.isCurrentUser);
  const userPercentile = currentUser?.percentile || 50;

  const handleScrollToUser = () => {
    // If not authenticated, show auth modal
    if (!isAuthenticated) {
      setAuthPromptReason('profile'); // Using 'profile' as closest context
      setShowAuthModal(true);
      return;
    }

    // Find user's position in full leaderboard
    const userIndex = fullLeaderboardData.findIndex(u => u.isCurrentUser);

    if (userIndex === -1) {
      console.warn('Current user not found in leaderboard');
      return;
    }

    // If user is beyond the currently displayed items (first 15), load all rankings
    if (userIndex >= 15 && !showAll) {
      setShowAll(true);

      // Wait for DOM to update after showing all, then scroll
      setTimeout(() => {
        scrollToUserRow();
      }, 100);
    } else {
      // User is already visible, scroll immediately
      scrollToUserRow();
    }
  };

  const scrollToUserRow = () => {
    const userRow = document.querySelector('[data-current-user="true"]');

    if (userRow) {
      // Smooth scroll to center user's row on screen
      userRow.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest'
      });

      // Add brief highlight flash
      userRow.classList.add('ring-2', 'ring-neon-cyan', 'ring-opacity-100');
      setTimeout(() => {
        userRow.classList.remove('ring-2', 'ring-neon-cyan', 'ring-opacity-100');
      }, 1500);
    }
  };

  // Header with balance display
  const header = (
    <div className="flex items-center justify-between px-4 py-3">
      <h1 className="text-xl font-bold text-neon-cyan">PRDKT</h1>
      <BalanceDisplay />
    </div>
  );

  return (
    <AppShell header={header}>
      <div className="p-4">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Top Predictors 🏆</h1>
          <p className="text-sm text-text-secondary">
            Leaderboard updates every hour
          </p>
        </div>

        {/* Jump to User Button */}
        <GradientPillButton
          onClick={handleScrollToUser}
          icon={<ChevronDown className="w-5 h-5" strokeWidth={2.5} />}
          ariaLabel={isAuthenticated ? `Jump to your position: Top ${userPercentile}` : 'Login to see your rank'}
          className="mb-6"
        >
          {isAuthenticated ? (
            <>
              <span>You&apos;re Top {userPercentile}</span>
              <span className="opacity-80">•</span>
              <span className="opacity-90">Find Me</span>
            </>
          ) : (
            <span>login to see your rank</span>
          )}
        </GradientPillButton>

        {/* Period Tabs */}
        <PrdktTabs
          tabs={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'all-time', label: 'All-Time' }
          ]}
          value={period}
          onValueChange={handlePeriodChange}
          className="mb-6"
        />
      </div>

      {/* Leaderboard List */}
      <div className="px-4 space-y-3">
        {leaderboardData.map((user, index) => (
          <LeaderboardRow key={user.id} user={user} rank={index} period={period} />
        ))}
      </div>

      {/* Load More / Show Less Button */}
      {fullLeaderboardData.length > 15 && (
        <div className="p-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={toggleShowAll}
          >
            {showAll ? 'Show Less' : 'Load More'}
          </Button>
        </div>
      )}
    </AppShell>
  );
}
