import { LiquidityTier } from '@/components/features/create/liquidity-tier-card';

export const LIQUIDITY_TIERS: LiquidityTier[] = [
  {
    id: 'no-liquidity',
    title: 'No Liquidity',
    subtitle: null,
    liquidityAmount: 0,
    creatorFeePercent: 0.25,
    badge: null,
    earningsBoost: 0,
  },
  {
    id: 'low-liquidity',
    title: '$50 Liquidity',
    subtitle: '40% higher earnings!',
    liquidityAmount: 50,
    creatorFeePercent: 0.35,
    badge: null,
    earningsBoost: 40,
  },
  {
    id: 'mid-liquidity',
    title: '$100 Liquidity',
    subtitle: '100% higher earnings!',
    liquidityAmount: 100,
    creatorFeePercent: 0.5,
    badge: 'POPULAR',
    earningsBoost: 100,
  },
  {
    id: 'high-liquidity',
    title: '$500 Liquidity',
    subtitle: '160% higher earnings!',
    liquidityAmount: 500,
    creatorFeePercent: 0.65,
    badge: 'MAX BOOST',
    earningsBoost: 160,
  },
];
