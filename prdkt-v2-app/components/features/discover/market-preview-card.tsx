'use client';

import { Market } from '@/lib/types/models';
import { UserAvatar } from '@/components/features/user-avatar';
import { CustomBadge } from '@/components/shared/custom-badge';
import { GradientContainer } from '@/components/shared/gradient-container';

interface MarketPreviewCardProps {
  market: Market;
  onClick: () => void;
}

export function MarketPreviewCard({ market, onClick }: MarketPreviewCardProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-full rounded-2xl overflow-hidden transition-all active:scale-95 hover:scale-[1.02]"
    >
      <div className="aspect-[16/10] relative">
        {/* Background (gradient or image) */}
        <GradientContainer variant="primary">
          <div />
        </GradientContainer>

        {/* Dark overlay gradient for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Creator Info (Top Left) */}
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <UserAvatar
            username={market.creatorUsername}
            imageUrl={market.creatorAvatar}
            size="sm"
            showRing
          />
          <div className="text-xs font-medium">@{market.creatorUsername}</div>
        </div>

        {/* Hot Badge (Top Right) */}
        {market.isHot && (
          <div className="absolute top-2 right-2">
            <CustomBadge variant="hot">Hot 🔥</CustomBadge>
          </div>
        )}

        {/* Question (Bottom) */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="text-sm font-bold line-clamp-2 drop-shadow-lg mb-2">
            {market.question}
          </div>

          {/* Stats - responsive sizing */}
          <div className="flex flex-nowrap items-center gap-2 sm:gap-2.5 md:gap-3 text-xs sm:text-sm min-w-0 overflow-hidden">
            <span className="bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0">
              👥 {(market.participants / 1000).toFixed(1)}K
            </span>
            <span className="bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0">
              💰 ${(market.volume / 1000).toFixed(1)}K
            </span>
            <span className="bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0 min-w-0 overflow-hidden">
              <span className="truncate">{market.yesPercent}% YES</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
