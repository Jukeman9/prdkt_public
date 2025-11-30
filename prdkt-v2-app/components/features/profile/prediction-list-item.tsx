'use client';

import { Prediction, Market } from '@/lib/types/models';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface PredictionListItemProps {
  prediction: Prediction;
  market: Market;
  onClick?: () => void;
  showProfit?: boolean; // NEW: Toggle profit display for historical predictions
}

export function PredictionListItem({ prediction, market, onClick, showProfit = false }: PredictionListItemProps) {
  const isYes = prediction.position === 'YES';
  const positionColor = isYes ? 'text-neon-lime-bright' : 'text-red-bright';
  const borderColor = isYes ? 'border-neon-lime-bright/20' : 'border-red-bright/20';

  // Calculate profit/loss for historical predictions
  const profit = prediction.profit ?? 0;
  const isProfit = profit > 0;
  const profitText = isProfit ? `+$${profit.toFixed(0)}` : `-$${Math.abs(profit).toFixed(0)}`;

  return (
    <div
      onClick={onClick}
      className={`bg-surface-raised rounded-xl p-3 border ${borderColor} ${onClick ? 'cursor-pointer hover:bg-surface-hover transition-colors' : ''}`}
    >
      <div className="flex justify-between items-start mb-1">
        <div className="flex-1 pr-2">
          <div className="font-medium text-base line-clamp-2">{market.question}</div>
          <div className="text-sm text-text-tertiary mt-1">
            Position: <span className={`font-bold ${positionColor}`}>
              {prediction.position}
            </span> • ${prediction.stake.toFixed(2)} staked
          </div>
        </div>

        {/* Right side: Show profit + time for historical, just time for active */}
        <div className="flex flex-col items-end justify-center ml-2 flex-shrink-0">
          {showProfit && (
            <div className="text-lg font-bold text-white whitespace-nowrap">
              {profitText}
            </div>
          )}
          <div className="text-sm text-text-secondary whitespace-nowrap">
            {formatDistanceToNow(market.endsAt, { addSuffix: true })}
          </div>
        </div>
      </div>
    </div>
  );
}
