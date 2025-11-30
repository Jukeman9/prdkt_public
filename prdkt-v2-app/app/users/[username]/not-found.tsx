'use client';

import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { UserX } from 'lucide-react';

export default function NotFoundPage() {
  const router = useRouter();
  return (
    <AppShell>
      <div className="flex items-center justify-center min-h-[calc(100vh-72px)]">
        <EmptyState
          icon={UserX}
          title="User not found"
          description="This user doesn't exist or may have deleted their account"
          action={
            <Button
              variant="gradient"
              onClick={() => router.push('/top')}
            >
              Browse Leaderboard
            </Button>
          }
        />
      </div>
    </AppShell>
  );
}
