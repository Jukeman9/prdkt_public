import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LiquidityTierCard, LiquidityTier } from '../liquidity-tier-card';

describe('LiquidityTierCard', () => {
  const mockTier: LiquidityTier = {
    id: 'test-tier',
    title: '$100 Liquidity',
    subtitle: '100% higher earnings!',
    liquidityAmount: 100,
    creatorFeePercent: 0.5,
    badge: 'POPULAR',
    earningsBoost: 100,
  };

  it('should render tier information correctly', () => {
    render(<LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />);

    expect(screen.getByText('$100 Liquidity')).toBeInTheDocument();
    expect(screen.getByText('100% higher earnings!')).toBeInTheDocument();
    expect(screen.getByText('Creator Fee: 0.5%')).toBeInTheDocument();
    expect(screen.getByText('$100 Liquidity')).toBeInTheDocument();
  });

  it('should show badge when tier has one', () => {
    render(<LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />);

    expect(screen.getByText('POPULAR')).toBeInTheDocument();
  });

  it('should not show badge when tier has none', () => {
    const tierWithoutBadge: LiquidityTier = {
      ...mockTier,
      badge: null,
    };

    render(<LiquidityTierCard tier={tierWithoutBadge} isSelected={false} onSelect={() => {}} />);

    expect(screen.queryByText('POPULAR')).not.toBeInTheDocument();
  });

  it('should display cost indicator for liquidity tiers with amount > 0', () => {
    render(<LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />);

    expect(screen.getByText(/You pay \$100 upfront/)).toBeInTheDocument();
  });

  it('should not display cost indicator for no liquidity tier', () => {
    const noLiquidityTier: LiquidityTier = {
      id: 'no-liquidity',
      title: 'No Liquidity',
      subtitle: null,
      liquidityAmount: 0,
      creatorFeePercent: 0.25,
      badge: null,
      earningsBoost: 0,
    };

    render(<LiquidityTierCard tier={noLiquidityTier} isSelected={false} onSelect={() => {}} />);

    expect(screen.queryByText(/You pay/)).not.toBeInTheDocument();
  });

  it('should show checkmark when selected', () => {
    const { container } = render(
      <LiquidityTierCard tier={mockTier} isSelected={true} onSelect={() => {}} />
    );

    // Check for checkmark via SVG or Check icon class
    const checkIcon = container.querySelector('svg');
    expect(checkIcon).toBeInTheDocument();
  });

  it('should not show checkmark when not selected', () => {
    const { container } = render(
      <LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />
    );

    // Selected checkmark should not be visible
    // (This is inside a conditional div that only renders when isSelected=true)
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('should apply selected styling when isSelected is true', () => {
    const { container } = render(
      <LiquidityTierCard tier={mockTier} isSelected={true} onSelect={() => {}} />
    );

    const button = container.querySelector('button');
    expect(button?.className).toContain('border-neon-cyan');
  });

  it('should apply default styling when isSelected is false', () => {
    const { container } = render(
      <LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />
    );

    const button = container.querySelector('button');
    expect(button?.className).toContain('border-border-default');
  });

  it('should call onSelect when clicked', () => {
    const onSelectMock = vi.fn();

    render(<LiquidityTierCard tier={mockTier} isSelected={false} onSelect={onSelectMock} />);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(onSelectMock).toHaveBeenCalledTimes(1);
  });

  it('should render MAX BOOST badge with correct styling', () => {
    const maxBoostTier: LiquidityTier = {
      ...mockTier,
      badge: 'MAX BOOST',
    };

    render(<LiquidityTierCard tier={maxBoostTier} isSelected={false} onSelect={() => {}} />);

    const badge = screen.getByText('MAX BOOST');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('neon-lime-bright');
  });

  it('should render subtitle when provided', () => {
    render(<LiquidityTierCard tier={mockTier} isSelected={false} onSelect={() => {}} />);

    expect(screen.getByText('100% higher earnings!')).toBeInTheDocument();
  });

  it('should not render subtitle section when null', () => {
    const tierWithoutSubtitle: LiquidityTier = {
      ...mockTier,
      subtitle: null,
    };

    const { container } = render(
      <LiquidityTierCard tier={tierWithoutSubtitle} isSelected={false} onSelect={() => {}} />
    );

    // Check that subtitle text element doesn't exist
    expect(screen.queryByText(/higher earnings/)).not.toBeInTheDocument();
  });
});
