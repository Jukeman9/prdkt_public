/**
 * Home Page - Redirects to feed (main experience)
 *
 * The main user experience is in /feed where the card stack lives.
 * This page can be used for landing/onboarding in the future.
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CardStackSkeleton } from '@/components/features/prediction-card/card-skeleton';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to feed page (main experience)
    router.push('/feed');
  }, [router]);

  // Show loading while redirecting
  return (
    <div className="h-screen flex items-center justify-center">
      <div className="w-full max-w-md h-[80vh]">
        <CardStackSkeleton count={3} />
      </div>
    </div>
  );
}
