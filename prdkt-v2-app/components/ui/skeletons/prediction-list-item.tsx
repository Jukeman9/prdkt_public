import { Skeleton } from '@/components/ui/skeleton';

export function PredictionListItemSkeleton() {
  return (
    <div className="bg-surface-raised rounded-xl p-3 border border-border-default">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          {/* Question */}
          <Skeleton className="h-4 w-3/4 mb-2" />
          {/* Metadata */}
          <Skeleton className="h-3 w-1/2" />
        </div>
        {/* Timestamp */}
        <Skeleton className="h-3 w-16 ml-2" />
      </div>
      <div className="flex justify-between items-center">
        {/* Current odds */}
        <Skeleton className="h-3 w-20" />
        {/* Potential profit */}
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
