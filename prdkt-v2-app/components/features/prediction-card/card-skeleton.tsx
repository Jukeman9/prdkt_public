/**
 * Card Skeleton - Loading state for prediction cards
 *
 * Matches the exact dimensions and layout of PredictionCard
 * with shimmer animation for smooth loading experience
 */

'use client';

import { Skeleton } from '@/components/ui/skeleton';

export function CardSkeleton() {
  return (
    <div className="h-full flex flex-col bg-background">
      {/* 80% Media Container Skeleton */}
      <div className="relative flex-[0_0_80%] overflow-hidden">
        {/* Background gradient shimmer */}
        <div className="absolute inset-0 bg-gradient-to-br from-surface to-surface-raised animate-shimmer" />

        {/* Gradient Overlay (same as real card) */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />

        {/* Overlay Content Skeleton */}
        <div className="relative h-full flex flex-col justify-between p-4">
          {/* Top Section - Creator Skeleton */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {/* Avatar skeleton */}
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="space-y-2">
                {/* Username skeleton */}
                <Skeleton className="h-4 w-24" />
                {/* Time skeleton */}
                <Skeleton className="h-3 w-16" />
              </div>
            </div>

            {/* Badge skeleton */}
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>

          {/* Center Section - Question Skeleton */}
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="w-full space-y-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-4/5 mx-auto" />
              <Skeleton className="h-8 w-3/4 mx-auto" />
            </div>
          </div>

          {/* Bottom Section - Stats & Odds Skeleton */}
          <div className="space-y-3">
            {/* Stats badges skeleton */}
            <div className="flex justify-center gap-3">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            {/* Odds display skeleton */}
            <div className="bg-black/60 backdrop-blur-md rounded-2xl p-3 space-y-3">
              {/* Percentage bar skeleton */}
              <Skeleton className="h-4 w-full rounded-full" />

              {/* Odds pills skeleton */}
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 20% Action Zone Skeleton */}
      <div className="flex-[0_0_20%] bg-gradient-to-t from-surface to-transparent p-4">
        <div className="space-y-3">
          {/* Profit calculator skeleton */}
          <div className="bg-neon-cyan/5 border border-neon-cyan/20 rounded-xl p-3 space-y-2">
            <Skeleton className="h-3 w-48 mx-auto" />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Skeleton className="h-3 w-16 mx-auto" />
                <Skeleton className="h-6 w-20 mx-auto" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-16 mx-auto" />
                <Skeleton className="h-6 w-20 mx-auto" />
              </div>
            </div>
          </div>

          {/* Action buttons skeleton */}
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-[52px] rounded-2xl" />
            <Skeleton className="h-[52px] rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Multiple card skeletons for stack loading
 */
export function CardStackSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="relative h-full w-full">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="absolute inset-0"
          style={{
            transform: `scale(${1 - index * 0.05}) translateY(${index * 10}px)`,
            opacity: 1 - index * 0.2,
            zIndex: 10 - index,
          }}
        >
          <CardSkeleton />
        </div>
      ))}
    </div>
  );
}
