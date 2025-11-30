'use client';

import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Market } from '@/lib/types/models';
import { calculateProfit } from '@/lib/utils/calculations';
import { useStore } from '@/lib/store';

interface PredictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  market: Market;
  position: 'YES' | 'NO';
  userBalance: number;
  onConfirm: (amount: number) => void;
}

const QUICK_AMOUNTS = [5, 10, 25, 50];

type ModalStep = 'amount' | 'confirm' | 'success';

export function PredictionModal({
  isOpen,
  onClose,
  market,
  position,
  userBalance,
  onConfirm,
}: PredictionModalProps) {
  const [step, setStep] = useState<ModalStep>('amount');
  const [selectedAmount, setSelectedAmount] = useState<number>(10);
  const [customAmount, setCustomAmount] = useState<string>('');
  const setNavigationVisible = useStore((state) => state.setNavigationVisible);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const setShowAuthModal = useStore((state) => state.setShowAuthModal);
  const setAuthPromptReason = useStore((state) => state.setAuthPromptReason);
  const setRestoreComponentModalCallback = useStore((state) => state.setRestoreComponentModalCallback);

  // Control navigation visibility when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setNavigationVisible(false);
    } else {
      setNavigationVisible(true);
    }
  }, [isOpen, setNavigationVisible]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep('amount');
        setSelectedAmount(10);
        setCustomAmount('');
      }, 300); // Wait for close animation
    }
  }, [isOpen]);

  // Get current amount (custom or quick)
  const currentAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;

  // Calculate profit with platform fee
  const profit = calculateProfit(
    currentAmount,
    position === 'YES' ? market.yesPercent : market.noPercent
  );

  // Calculate total return (stake + profit)
  const totalReturn = currentAmount + profit;

  // Check if amount is valid (only check minimum, not balance at this step)
  const isValidAmount = currentAmount >= 5;

  // Balance validation moved to confirm step (not checked here)

  const handleQuickAmount = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (value: string) => {
    // Only allow numbers and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setCustomAmount(value);
      setSelectedAmount(0); // Clear quick amount selection
    }
  };

  const handleNext = () => {
    if (isValidAmount) {
      setStep('confirm');
    }
  };

  const handleConfirm = () => {
    // Check authentication first (guest users should be prompted to login)
    if (!isAuthenticated) {
      // Save snapshot of current modal state
      const currentState = {
        step,
        selectedAmount,
        customAmount,
      };

      // Create restoration callback that will reopen this modal with saved state
      const restoreCallback = () => {
        setStep(currentState.step);
        setSelectedAmount(currentState.selectedAmount);
        setCustomAmount(currentState.customAmount);
        // Modal will remain open (don't need to call onClose)
      };

      // Store restoration callback in Zustand
      setRestoreComponentModalCallback(restoreCallback);

      // Show auth modal for guest users
      setShowAuthModal(true);
      setAuthPromptReason('prediction');
      // DO NOT close prediction modal - it stays in background
      return;
    }

    // Check balance for authenticated users
    if (currentAmount > userBalance) {
      // Show insufficient funds error (could be a toast or inline error)
      // For now, prevent confirmation and show error in UI
      alert(`Insufficient funds. Your balance: $${userBalance.toFixed(2)}`);
      return;
    }

    // All validations passed - proceed with prediction
    setStep('success');
    // Auto-close after animation
    setTimeout(() => {
      onConfirm(currentAmount);
      onClose();
    }, 1500);
  };

  const handleBack = () => {
    setStep('amount');
  };

  const positionBg = position === 'YES' ? 'bg-neon-lime-bright' : 'bg-red-bright';
  const positionBorder = position === 'YES' ? 'border-neon-lime-bright' : 'border-red-bright';
  const positionText = position === 'YES' ? 'text-neon-lime-bright' : 'text-red-bright';

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side="bottom"
        className="w-full max-w-[430px] mx-auto h-auto max-h-[75vh] overflow-y-auto rounded-t-2xl bg-surface-raised border-border-default"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <AnimatePresence mode="wait">
          {step === 'amount' && (
            <motion.div
              key="amount"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <SheetHeader>
                <SheetTitle className="text-xl font-bold">
                  Predict {position}
                </SheetTitle>
              </SheetHeader>

              <div className="space-y-4 mt-4">
                {/* Market Question - No Box, Plain Text */}
                <p className="text-sm text-text-secondary line-clamp-2">
                  {market.question}
                </p>

                {/* Quick Amount Buttons */}
                <div>
                  <label className="text-sm font-semibold text-text-secondary mb-2 block">
                    Select Amount
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {QUICK_AMOUNTS.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => handleQuickAmount(amount)}
                        className={`
                          py-4 px-6 rounded-xl font-bold transition-all
                          flex items-center justify-center
                          ${selectedAmount === amount && !customAmount
                            ? `${positionBg} text-white text-shadow-strong`
                            : 'bg-surface text-text-primary hover:bg-surface-raised border border-border-default'
                          }
                        `}
                      >
                        ${amount}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amount Input */}
                <div>
                  <label className="text-sm font-semibold text-text-secondary mb-2 block">
                    Or Enter Custom Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary text-lg">
                      $
                    </span>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={customAmount || selectedAmount.toString()}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      placeholder="0.00"
                      className="pl-8 py-4 text-lg font-bold bg-surface-raised border-border-default rounded-xl"
                    />
                  </div>
                </div>

                {/* Profit Calculator */}
                <div className={`${position === 'YES' ? 'bg-neon-lime-bright/[0.03] border-2 border-neon-lime-bright' : 'bg-red-bright/[0.03] border-2 border-red-bright'} rounded-xl p-4`}>
                  <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
                    Potential Return
                  </div>
                  <div className={`text-2xl font-bold ${positionText}`}>
                    ${totalReturn.toFixed(2)}{' '}
                    <span className="text-base font-medium text-text-secondary">
                      (${currentAmount.toFixed(2)} stake + ${profit.toFixed(2)} reward)
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={onClose}
                    className="flex-1 py-7 px-10 font-bold text-lg rounded-xl bg-surface-raised border border-border-default hover:bg-surface
                               whitespace-normal leading-tight text-center
                               flex items-center justify-center"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleNext}
                    disabled={!isValidAmount || currentAmount < 5}
                    className={`flex-1 py-7 px-10 font-bold text-lg rounded-xl ${positionBg} hover:opacity-90 text-white text-shadow-strong border border-border-default hover:bg-surface
                                whitespace-normal leading-tight text-center
                                flex items-center justify-center`}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'confirm' && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <SheetHeader>
                <SheetTitle className="text-xl font-bold">Confirm Prediction</SheetTitle>
              </SheetHeader>

              <div className="space-y-4 mt-4">
                {/* Summary - New Layout */}
                <div className="space-y-0">
                  {/* Market Row */}
                  <div className="py-3">
                    <div className="text-sm font-semibold text-text-secondary mb-1">Market</div>
                    <div className="text-sm font-medium line-clamp-2">{market.question}</div>
                  </div>
                  <div className="h-px bg-border-default"></div>

                  {/* Position Row */}
                  <div className="py-3 flex justify-between items-center">
                    <span className="text-sm font-semibold text-text-secondary">Position</span>
                    <Badge className={`${positionBg} text-white text-shadow-strong text-sm px-3 py-1 font-bold rounded-full`}>
                      {position}
                    </Badge>
                  </div>
                  <div className="h-px bg-border-default"></div>

                  {/* Stake Row */}
                  <div className="py-3 flex justify-between items-center">
                    <span className="text-sm font-semibold text-text-secondary">Stake</span>
                    <span className="text-lg font-bold">${currentAmount.toFixed(2)}</span>
                  </div>
                  <div className="h-px bg-border-default"></div>

                  {/* Potential Return Row */}
                  <div className="py-3 flex justify-between items-center">
                    <span className="text-sm font-semibold text-text-secondary">Potential Return</span>
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">
                        ${totalReturn.toFixed(2)}
                      </div>
                      <div className="text-xs font-medium text-text-secondary">
                        (${currentAmount.toFixed(2)} stake + ${profit.toFixed(2)} reward)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 py-7 px-10 font-bold text-lg rounded-xl bg-surface-raised
                               whitespace-normal leading-tight text-center
                               flex items-center justify-center"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleConfirm}
                    className={`flex-1 py-7 px-10 font-bold text-lg rounded-xl ${positionBg} hover:opacity-90 text-white text-shadow-strong
                                whitespace-normal leading-tight text-center
                                flex items-center justify-center`}
                  >
                    Confirm Prediction
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="flex flex-col items-center justify-center py-8"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', duration: 0.6, delay: 0.1 }}
                className={`w-20 h-20 rounded-full ${positionBg} flex items-center justify-center mb-4`}
              >
                <Check className="w-10 h-10 text-white" />
              </motion.div>

              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold mb-2 text-center"
              >
                Prediction Placed!
              </motion.h3>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-text-secondary text-center"
              >
                ${currentAmount.toFixed(2)} on {position}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}
