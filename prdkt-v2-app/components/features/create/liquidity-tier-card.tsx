import { Check, Coins } from 'lucide-react';
import { motion } from 'framer-motion';

export interface LiquidityTier {
  id: string;
  title: string;
  subtitle: string | null;
  liquidityAmount: number;
  creatorFeePercent: number;
  badge: 'POPULAR' | 'MAX BOOST' | null;
  earningsBoost: number; // Percentage increase vs base tier (0.25%)
}

interface LiquidityTierCardProps {
  tier: LiquidityTier;
  isSelected: boolean;
  onSelect: () => void;
}

export function LiquidityTierCard({ tier, isSelected, onSelect }: LiquidityTierCardProps) {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative w-full text-left rounded-xl p-4 transition-all ${
        isSelected
          ? 'bg-neon-cyan/10 border-2 border-neon-cyan shadow-glow-cyan-md'
          : 'bg-surface-raised border-2 border-border-default hover:border-neon-cyan/50 hover:shadow-glow-cyan-sm'
      }`}
    >
      {/* Selected Checkmark */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="absolute top-3 right-3 w-6 h-6 rounded-full bg-neon-cyan flex items-center justify-center shadow-glow-cyan-sm"
        >
          <Check className="w-4 h-4 text-background" strokeWidth={3} />
        </motion.div>
      )}

      {/* Badge */}
      {tier.badge && (
        <div
          className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold mb-2 ${
            tier.badge === 'POPULAR'
              ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
              : 'bg-neon-lime-bright/20 text-neon-lime-bright border border-neon-lime-bright/30'
          }`}
        >
          {tier.badge}
        </div>
      )}

      {/* Title */}
      <div className="text-lg font-bold text-text-primary mb-2">{tier.title}</div>

      {/* Fee & Earnings Info */}
      <div className="flex items-center justify-between text-xs text-text-tertiary">
        <span>Creator Fee: {tier.creatorFeePercent}%</span>
        {tier.subtitle && <span className="text-sm font-bold text-neon-cyan">{tier.subtitle}</span>}
      </div>

      {/* Cost Indicator (only show if liquidity required) */}
      {tier.liquidityAmount > 0 && (
        <div className="mt-2 pt-2 border-t border-border-default text-sm text-text-secondary flex items-center gap-2">
          <Coins className="w-4 h-4 text-neon-cyan" />
          <span>Fully refundable after market ends</span>
        </div>
      )}
    </motion.button>
  );
}
