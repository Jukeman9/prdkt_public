import { useState, useCallback } from 'react';
import { useStore } from '@/lib/store';
import type { Market, Prediction } from '@/lib/types/models';
import { calculateProfit } from '@/lib/utils/calculations';

export function usePrediction() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<'YES' | 'NO'>('YES');

  const balance = useStore((state) => state.balance);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const guestPredictionDrafts = useStore((state) => state.guestPredictionDrafts);
  const updateBalance = useStore((state) => state.updateBalance);
  const addPrediction = useStore((state) => state.addPrediction);
  const incrementPredictions = useStore((state) => state.incrementPredictions);
  const setShowAuthModal = useStore((state) => state.setShowAuthModal);
  const setAuthPromptReason = useStore((state) => state.setAuthPromptReason);
  const setAuthReturnPath = useStore((state) => state.setAuthReturnPath);

  const openPredictionModal = useCallback((market: Market, position: 'YES' | 'NO') => {
    setSelectedMarket(market);
    setSelectedPosition(position);
    setIsModalOpen(true);
  }, []);

  const closePredictionModal = useCallback(() => {
    setIsModalOpen(false);
    // Wait for close animation before clearing state
    setTimeout(() => {
      setSelectedMarket(null);
    }, 300);
  }, []);

  const placePrediction = useCallback(
    async (amount: number) => {
      if (!selectedMarket) return;

      // Auth guard: Check if user is authenticated
      if (!isAuthenticated) {
        // Save prediction draft for post-login
        const draft = {
          marketId: selectedMarket.id,
          position: selectedPosition,
          amount,
          timestamp: Date.now(),
        };

        // Store draft in Zustand
        useStore.setState((state: any) => ({
          guestPredictionDrafts: [...(state.guestPredictionDrafts || []), draft],
          activePredictionsExpiry: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7-day TTL
        }));

        // Save modal state for restoration after auth
        const setRestoreComponentModalCallback = useStore.getState().setRestoreComponentModalCallback;
        setRestoreComponentModalCallback(() => {
          // Reopen prediction modal with same market and position after login
          setSelectedMarket(selectedMarket);
          setSelectedPosition(selectedPosition);
          setIsModalOpen(true);
        });

        // Show auth modal
        setShowAuthModal(true);
        setAuthPromptReason('prediction');
        setAuthReturnPath(`/feed?marketId=${selectedMarket.id}`);

        // DO NOT close prediction modal - let it stay in background
        // closePredictionModal(); ← REMOVED
        return;
      }

      // Optimistic update - decrease balance immediately
      updateBalance(-amount);

      // Calculate potential profit
      const percent = selectedPosition === 'YES' ? selectedMarket.yesPercent : selectedMarket.noPercent;
      const potentialProfit = calculateProfit(amount, percent);

      // Create prediction object
      const prediction: Prediction = {
        id: `pred-${Date.now()}`,
        userId: 'demo-user', // In real app, get from auth
        marketId: selectedMarket.id,
        position: selectedPosition,
        stake: amount, // Use 'stake' not 'amount' for regulatory compliance
        potentialProfit,
        settled: false,
        profit: 0,
        createdAt: new Date(),
      };

      // Add to active predictions
      addPrediction(prediction);

      // Increment total predictions count
      incrementPredictions();

      // Simulate API call
      try {
        // In real app: await placePredictionAPI(prediction)
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        // Rollback on error
        updateBalance(amount);
      }
    },
    [
      selectedMarket,
      selectedPosition,
      isAuthenticated,
      guestPredictionDrafts,
      updateBalance,
      addPrediction,
      incrementPredictions,
      setShowAuthModal,
      setAuthPromptReason,
      setAuthReturnPath,
      closePredictionModal,
    ]
  );

  return {
    isModalOpen,
    selectedMarket,
    selectedPosition,
    balance,
    openPredictionModal,
    closePredictionModal,
    placePrediction,
  };
}
