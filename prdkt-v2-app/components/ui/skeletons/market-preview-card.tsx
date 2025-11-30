import { Skeleton } from '@/components/ui/skeleton';

/**
 * Skeleton loader for MarketPreviewCard
 * Matches the layout of components/features/discover/market-preview-card.tsx
 */
export function MarketPreviewCardSkeleton() {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden">
      {/* Aspect ratio container (16:10) */}
      <div className="aspect-[16/10] relative bg-surface-raised">
        {/* Background skeleton */}
        <Skeleton className="absolute inset-0 rounded-none" />

        {/* Creator Info (Top Left) */}
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <Skeleton className="w-8 h-8 rounded-full" /> {/* Avatar */}
          <Skeleton className="h-3 w-20" /> {/* Username */}
        </div>

        {/* Question and Stats (Bottom) */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          {/* Question - 2 lines */}
          <div className="mb-2 space-y-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>

          {/* Stats pills */}
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16" /> {/* Participants */}
            <Skeleton className="h-6 w-16" /> {/* Volume */}
            <Skeleton className="h-6 w-20" /> {/* YES % */}
          </div>
        </div>
      </div>
    </div>
  );
}
