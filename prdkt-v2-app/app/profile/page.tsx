'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { ProfileContent } from '@/components/features/profile/profile-content';
import { AppShell } from '@/components/layout/app-shell';
import { BalanceDisplay } from '@/components/features/balance-display';
import { generatedUsers } from '@/lib/api/mock/generated-data/users';

export default function ProfilePage() {
  const router = useRouter();
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const username = useStore((state) => state.username);
  const avatar = useStore((state) => state.avatar);
  const balance = useStore((state) => state.balance);
  const accuracy = useStore((state) => state.accuracy);
  const streak = useStore((state) => state.streak);
  const correctPredictions = useStore((state) => state.correctPredictions);
  const unlockedAchievements = useStore((state) => state.unlockedAchievements);
  const predictionHistory = useStore((state) => state.predictionHistory);

  const setShowAuthModal = useStore((state) => state.setShowAuthModal);
  const setAuthPromptReason = useStore((state) => state.setAuthPromptReason);
  const setAuthReturnPath = useStore((state) => state.setAuthReturnPath);

  // Auth guard: Redirect guests to feed with auth modal
  useEffect(() => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      setAuthPromptReason('profile');
      setAuthReturnPath('/profile');
      router.push('/feed');
    }
  }, [isAuthenticated, router, setShowAuthModal, setAuthPromptReason, setAuthReturnPath]);

  // Get user bio from generated data
  const demoUser = generatedUsers.find(u => u.id === 'user-1');
  const bio = demoUser?.bio || "Catching cultural waves before they break 🌊";

  // Don't render profile content for guests (will redirect)
  if (!isAuthenticated) {
    return null;
  }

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
        username={username || 'demouser'}
        avatar={avatar}
        bio={bio}
        balance={balance}
        accuracy={accuracy}
        streak={streak}
        correctPredictions={correctPredictions}
        unlockedAchievements={unlockedAchievements}
        predictionHistory={predictionHistory}
        showBalance={true}
        isOwnProfile={true}
      />
    </AppShell>
  );
}
