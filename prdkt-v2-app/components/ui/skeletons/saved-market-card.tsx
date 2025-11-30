import { Skeleton } from '@/components/ui/skeleton';

/**
 * Skeleton loader for SavedMarketCard
 * Matches the layout of components/features/saves/saved-market-card.tsx
 */
export function SavedMarketCardSkeleton() {
  return (
    <div className="bg-surface-raised border border-border-default rounded-xl overflow-hidden">
      {/* Top: Image Container (h-32 = 128px) */}
      <Skeleton className="h-32 w-full rounded-none" />

      {/* Bottom: Info Container */}
      <div className="px-3 pt-3 pb-2 space-y-1.5">
        {/* Question - 2 lines */}
        <div className="space-y-1">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>

        {/* Market stats row */}
        <div className="flex gap-2">
          <Skeleton className="h-3 w-12" /> {/* Volume */}
          <Skeleton className="h-3 w-12" /> {/* Participants */}
          <Skeleton className="h-3 w-12" /> {/* Time */}
        </div>

        {/* YES/NO Buttons */}
        <div className="flex gap-2">
          <Skeleton className="h-12 flex-1" /> {/* YES button */}
          <Skeleton className="h-12 flex-1" /> {/* NO button */}
        </div>
      </div>
    </div>
  );
}
