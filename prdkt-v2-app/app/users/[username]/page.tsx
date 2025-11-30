import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { BalanceDisplay } from '@/components/features/balance-display';
import { ProfileContent } from '@/components/features/profile/profile-content';
import {
  getUserByUsername,
  getUserActivePredictions,
  getUserPredictionHistory,
} from '@/lib/api/mock/data';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { UserX } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ username: string }>;
}

// Generate metadata for the page
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const user = getUserByUsername(username);

  if (!user) {
    return {
      title: 'User not found | PRDKT',
    };
  }

  return {
    title: `${user.username}'s Profile | PRDKT`,
    description: user.bio || `View ${user.username}'s prediction stats and history on PRDKT`,
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;

  // Fetch user by username (case-insensitive)
  const user = getUserByUsername(username);

  // If user not found, show 404
  if (!user) {
    notFound();
  }

  // Fetch user's active predictions
  const activePredictions = getUserActivePredictions(user.id);

  // Fetch user's prediction history
  const history = getUserPredictionHistory(user.id);

  // Combine active and history predictions
  const allPredictions = [...activePredictions, ...history];

  // Header with balance display
  const header = (
    <div className="flex items-center justify-between px-4 py-3">
      <h1 className="text-xl font-bold text-neon-cyan">PRDKT</h1>
      <BalanceDisplay />
    </div>
  );

  return (
    <AppShell header={header}>
      <ProfileContent
        username={user.username}
        avatar={user.avatar}
        bio={user.bio}
        accuracy={user.accuracy}
        streak={user.streak}
        correctPredictions={user.totalWins}
        unlockedAchievements={user.unlockedAchievements || []}
        predictionHistory={allPredictions}
        showBalance={false}
        isOwnProfile={false}
      />
    </AppShell>
  );
}
