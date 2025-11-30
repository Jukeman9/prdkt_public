'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { ActionFooter } from '@/components/layout/action-footer';
import { useMarketValidation } from '@/lib/hooks/useMarketValidation';
import { Loader2, Info, CheckCircle, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { LiquidityTierCard } from '@/components/features/create/liquidity-tier-card';
import { useStore } from '@/lib/store';
import { toast } from '@/components/ui/custom-toast';
import { LIQUIDITY_TIERS } from '@/lib/constants/liquidity-tiers';

type Step = 'question' | 'liquidity';

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('question');
  const { validateQuestion, isValidating, error, result } = useMarketValidation();

  // Zustand store hooks - user data
  const balance = useStore((state) => state.balance);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const updateBalance = useStore((state) => state.updateBalance);
  const addMarket = useStore((state) => state.addMarket);
  const userId = useStore((state) => state.id);
  const username = useStore((state) => state.username);

  // Zustand store hooks - auth modal
  const setShowAuthModal = useStore((state) => state.setShowAuthModal);
  const setAuthPromptReason = useStore((state) => state.setAuthPromptReason);
  const setAuthReturnPath = useStore((state) => state.setAuthReturnPath);
  const setRestoreComponentModalCallback = useStore((state) => state.setRestoreComponentModalCallback);

  // Zustand store hooks - form persistence
  const questionDraft = useStore((state) => state.questionDraft);
  const selectedTierId = useStore((state) => state.selectedTierId);
  const extractedDate = useStore((state) => state.extractedDate);
  const setQuestionDraft = useStore((state) => state.setQuestionDraft);
  const setSelectedTier = useStore((state) => state.setSelectedTier);
  const setExtractedDate = useStore((state) => state.setExtractedDate);
  const clearDraft = useStore((state) => state.clearDraft);

  // Local state for UI (not persisted)
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate form on mount (restore from localStorage)
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Get selected tier object from ID
  const selectedTier = LIQUIDITY_TIERS.find((t) => t.id === selectedTierId) || LIQUIDITY_TIERS[2];

  const maxQuestionLength = 200;
  const questionLength = questionDraft.length;
  const questionValid = questionDraft.length > 10 && questionDraft.includes('?');

  const handleNext = async () => {
    if (step === 'question') {
      if (!questionValid) {
        return;
      }

      // Validate question with AI
      const validationResult = await validateQuestion(questionDraft);

      if (validationResult && validationResult.isValid) {
        // Store extracted date in Zustand (persisted)
        setExtractedDate(validationResult.extractedDate);
        // Auto-advance to Step 2 after 1 second
        setTimeout(() => {
          setStep('liquidity');
        }, 1000);
      }
      // If invalid, validation hook already sets error state
    }
  };

  const handleBack = () => {
    if (step === 'liquidity') setStep('question');
  };

  const handleSubmit = async () => {
    // Auth guard: Check if user is authenticated
    if (!isAuthenticated) {
      // Save create draft for post-login
      useStore.setState((state: any) => ({
        guestCreateDraft: {
          question: questionDraft,
          selectedTierId: selectedTierId,
          extractedDate: extractedDate,
          timestamp: Date.now(),
        },
        createDraftExpiry: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7-day TTL
      }));

      // Save page state for restoration after auth
      const currentState = { step };
      setRestoreComponentModalCallback(() => {
        // Restore the step (question already persisted in Zustand)
        setStep(currentState.step);
      });

      // Show auth modal
      setShowAuthModal(true);
      setAuthPromptReason('create');
      setAuthReturnPath('/create');
      // DO NOT navigate away - stay on create page
      return;
    }

    // Check if user has sufficient balance
    if (balance < selectedTier.liquidityAmount) {
      toast.error(
        'Insufficient Balance',
        `You need $${selectedTier.liquidityAmount} to create this market. Current balance: $${balance}`
      );
      return;
    }

    // Deduct balance for liquidity
    if (selectedTier.liquidityAmount > 0) {
      updateBalance(-selectedTier.liquidityAmount);
    }

    // Create market in store
    const newMarket = {
      id: `market-${Date.now()}`,
      creatorId: userId,
      creatorUsername: username,
      question: questionDraft,
      mediaType: 'image' as const,
      yesCount: 0,
      noCount: 0,
      yesPercent: 50,
      noPercent: 50,
      volume: selectedTier.liquidityAmount,
      participants: 0,
      endsAt: extractedDate ? new Date(extractedDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    };

    addMarket(newMarket);

    // Clear form draft after successful creation
    clearDraft();

    // Show success toast
    toast.success(
      'Success! 🎉',
      'DEMO MODE - market not published.'
    );

    // Navigate to feed after short delay for toast visibility
    setTimeout(() => {
      router.push('/feed');
    }, 1000);
  };

  const renderStep = () => {
    switch (step) {
      case 'question':
        return (
          <motion.div
            key="question"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-base font-bold mb-3">Prediction Question</label>
              <textarea
                value={questionDraft}
                onChange={(e) => setQuestionDraft(e.target.value.slice(0, maxQuestionLength))}
                placeholder="Will Bitcoin hit $100K by January 31, 2025?"
                className={`w-full bg-surface-raised border-2 rounded-xl p-4 text-base resize-none focus:ring-2 focus:outline-none transition-all min-h-[120px] ${
                  error && result && !result.isValid
                    ? 'border-red-bright focus:border-red-bright focus:ring-red-bright/30'
                    : 'border-border-default focus:border-neon-cyan focus:ring-neon-cyan/30'
                }`}
                rows={4}
                maxLength={maxQuestionLength}
              />
              <div className="flex justify-between items-center mt-3">
                <div className="flex items-center gap-2 text-sm">
                  {questionValid ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-neon-lime-bright" />
                      <span className="text-neon-lime-bright font-medium">Question looks good!</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-text-tertiary" />
                      <span className="text-text-tertiary">Must include a question mark (?)</span>
                    </>
                  )}
                </div>
                <div className={`text-sm font-mono ${questionLength > maxQuestionLength * 0.9 ? 'text-red-bright font-bold' : 'text-text-tertiary'}`}>
                  {questionLength}/{maxQuestionLength}
                </div>
              </div>
            </div>

            {/* Helper Text */}
            <div className="flex items-start gap-2 text-sm text-text-tertiary">
              <Info className="w-4 h-4 mt-0.5 text-neon-cyan flex-shrink-0" />
              <p>Include a specific date in your question (e.g., &apos;by January 31, 2025&apos;). AI will verify it&apos;s answerable.</p>
            </div>

            {/* AI Validation Loading State */}
            {isValidating && (
              <div className="flex items-center justify-center gap-2 mt-4 text-text-secondary">
                <Loader2 className="w-5 h-5 animate-spin text-neon-cyan" />
                <span className="text-sm">Checking if question is valid...</span>
              </div>
            )}

            {/* Validation Feedback */}
            {result && (
              <div className={`rounded-xl p-4 border-2 ${
                result.isValid
                  ? 'bg-neon-lime-bright/[0.03] border-neon-lime-bright'
                  : 'bg-red-bright/[0.03] border-red-bright'
              }`}>
                <div className="flex items-start gap-3">
                  {result.isValid ? (
                    <CheckCircle className="w-5 h-5 text-neon-lime-bright flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-bright flex-shrink-0 mt-0.5" />
                  )}
                  <div className={`text-sm font-medium ${
                    result.isValid ? 'text-neon-lime-bright' : 'text-red-bright'
                  }`}>
                    {result.feedback}
                  </div>
                </div>
              </div>
            )}

            {/* Error Feedback (network/API errors) */}
            {error && (
              <div className="bg-red-bright/[0.03] border-2 border-red-bright rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-bright flex-shrink-0 mt-0.5" />
                  <div className="text-sm font-medium text-red-bright">{error}</div>
                </div>
              </div>
            )}
          </motion.div>
        );

      case 'liquidity':
        return (
          <motion.div
            key="liquidity"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-xl font-bold mb-3">Choose Liquidity Tier</label>
              <p className="text-sm text-text-secondary mb-2">
                Providing liquidity is a refundable deposit that allows others to place larger predictions when your market starts.
              </p>
              <p className="text-sm text-text-tertiary mb-5 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-neon-cyan" />
                More liquidity = more trading activity = higher creator earnings
              </p>

              {/* Liquidity Tier Cards */}
              <div className="space-y-3">
                {LIQUIDITY_TIERS.map((tier) => (
                  <LiquidityTierCard
                    key={tier.id}
                    tier={tier}
                    isSelected={selectedTier.id === tier.id}
                    onSelect={() => setSelectedTier(tier.id)}
                  />
                ))}
              </div>
            </div>

            {/* How It Works Info */}
            <div className="flex items-start gap-2 text-sm text-text-tertiary bg-surface-raised border border-border-default rounded-xl p-4">
              <Info className="w-4 h-4 mt-0.5 text-neon-cyan flex-shrink-0" />
              <div className="space-y-1">
                <p className="font-bold text-text-primary">How Creator Earnings Work</p>
                <p className="text-xs text-text-primary">
                  You earn a {selectedTier.creatorFeePercent}% fee on every trade.
                  Higher liquidity attracts more predictors, increasing your potential earnings.
                </p>
              </div>
            </div>
          </motion.div>
        );
    }
  };

  // Don't render until hydrated to avoid mismatch
  if (!isHydrated) {
    return (
      <AppShell>
        <div className="p-4 flex items-center justify-center h-screen">
          <Loader2 className="w-6 h-6 animate-spin text-neon-cyan" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {/* Scrollable content with calculated padding */}
      <div className="p-4 pb-action-safe">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Create Market</h1>
          <p className="text-sm text-text-secondary">
            Create a market and earn fees from every trade
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className={`flex-1 h-1.5 rounded-full transition-all ${step === 'question' ? 'bg-neon-cyan shadow-glow-cyan-sm' : 'bg-surface-raised'}`} />
          <div className={`flex-1 h-1.5 rounded-full transition-all ${step === 'liquidity' ? 'bg-neon-cyan shadow-glow-cyan-sm' : 'bg-surface-raised'}`} />
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>

      {/* Fixed Action Footer */}
      <ActionFooter>
        <div className="flex gap-3 w-full">
          {step !== 'question' && (
            <Button
              variant="outline"
              onClick={handleBack}
              size="touch"
              className="flex-1 rounded-xl font-bold text-base"
            >
              Back
            </Button>
          )}
          <Button
            onClick={step === 'liquidity' ? handleSubmit : handleNext}
            variant="gradient"
            size="touch"
            disabled={step === 'question' && (!questionValid || isValidating)}
            className={`flex-1 rounded-xl font-bold text-base ${
              step === 'liquidity' ? 'shadow-glow-cyan-md hover:shadow-glow-cyan-lg' : ''
            }`}
          >
            {step === 'liquidity' ? 'Create Market' : 'Next'}
          </Button>
        </div>
      </ActionFooter>
    </AppShell>
  );
}
