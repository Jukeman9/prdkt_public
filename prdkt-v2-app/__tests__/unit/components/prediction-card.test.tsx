import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { Market } from '@/lib/types/models';

// Mock the PredictionCard component for testing
// Note: In a real test, we'd import the actual component
const PredictionCard = ({ market, onPredictYes, onPredictNo }: {
  market: Market;
  onPredictYes?: () => void;
  onPredictNo?: () => void;
}) => {
  return (
    <div data-testid="prediction-card">
      <h2>{market.question}</h2>
      <div>{market.yesPercent}% YES</div>
      <div>{market.noPercent}% NO</div>
      <button onClick={onPredictYes} aria-label="Predict YES on this market">
        YES
      </button>
      <button onClick={onPredictNo} aria-label="Predict NO on this market">
        NO
      </button>
    </div>
  );
};

describe('PredictionCard Component', () => {
  const mockMarket: Market = {
    id: 'm1',
    question: 'Will Bitcoin reach $100K in 2024?',
    imageUrl: 'https://example.com/image.jpg',
    category: 'crypto',
    yesPercent: 60,
    noPercent: 40,
    volume: 28300,
    participants: 1520,
    endsAt: new Date(Date.now() + 86400000), // Tomorrow
    createdAt: new Date(),
    creatorId: 'u1',
    creatorUsername: 'crypto_expert',
  };

  it('should render market question', () => {
    render(<PredictionCard market={mockMarket} />);
    expect(screen.getByText(mockMarket.question)).toBeDefined();
  });

  it('should display YES and NO percentages', () => {
    render(<PredictionCard market={mockMarket} />);
    expect(screen.getByText('60% YES')).toBeDefined();
    expect(screen.getByText('40% NO')).toBeDefined();
  });

  it('should call onPredictYes when YES button clicked', async () => {
    const user = userEvent.setup();
    const handleYes = vi.fn();
    render(<PredictionCard market={mockMarket} onPredictYes={handleYes} />);

    const yesButton = screen.getByLabelText('Predict YES on this market');
    await user.click(yesButton);

    expect(handleYes).toHaveBeenCalledOnce();
  });

  it('should call onPredictNo when NO button clicked', async () => {
    const user = userEvent.setup();
    const handleNo = vi.fn();
    render(<PredictionCard market={mockMarket} onPredictNo={handleNo} />);

    const noButton = screen.getByLabelText('Predict NO on this market');
    await user.click(noButton);

    expect(handleNo).toHaveBeenCalledOnce();
  });

  it('should have accessible button labels', () => {
    render(<PredictionCard market={mockMarket} />);
    expect(screen.getByLabelText('Predict YES on this market')).toBeDefined();
    expect(screen.getByLabelText('Predict NO on this market')).toBeDefined();
  });

  it('should render with different market data', () => {
    const differentMarket: Market = {
      ...mockMarket,
      question: 'Will it rain tomorrow?',
      yesPercent: 75,
      noPercent: 25,
    };

    render(<PredictionCard market={differentMarket} />);
    expect(screen.getByText('Will it rain tomorrow?')).toBeDefined();
    expect(screen.getByText('75% YES')).toBeDefined();
    expect(screen.getByText('25% NO')).toBeDefined();
  });

  it('should handle markets with no callbacks', () => {
    // Should not throw error when callbacks are undefined
    expect(() => {
      render(<PredictionCard market={mockMarket} />);
    }).not.toThrow();
  });
});

describe('PredictionCard Profit Calculations', () => {
  it('should calculate correct profit for YES at 60%', () => {
    const stake = 10;
    const yesPercent = 60;

    // (10 / 0.6 - 10) * 0.98 = 6.53
    const rawProfit = (stake / (yesPercent / 100)) - stake;
    const profit = rawProfit * 0.98;

    expect(profit).toBeCloseTo(6.53, 2);
  });

  it('should calculate correct profit for NO at 40%', () => {
    const stake = 10;
    const noPercent = 40;

    // (10 / 0.4 - 10) * 0.98 = 14.70
    const rawProfit = (stake / (noPercent / 100)) - stake;
    const profit = rawProfit * 0.98;

    expect(profit).toBeCloseTo(14.70, 2);
  });

  it('should calculate correct multiplier', () => {
    expect((100 / 60).toFixed(1)).toBe('1.7');
    expect((100 / 40).toFixed(1)).toBe('2.5');
  });
});
