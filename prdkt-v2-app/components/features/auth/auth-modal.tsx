'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { toast } from '@/components/ui/custom-toast';
import { useWalletConnection } from '@/components/features/wallet-connect/use-wallet-connection';

/**
 * Auth prompt copy configuration based on context
 * Different prompts for different user actions
 */
const authPrompts = {
  save_limit: {
    title: "Save unlimited markets",
    description: "You've saved 5 markets. Login to save more and sync across devices.",
    cta: "login with demo account"
  },
  prediction: {
    title: "Place your prediction",
    description: "Login to track your predictions and compete on leaderboards.",
    cta: "login with demo account"
  },
  create: {
    title: "Create your market",
    description: "Login to publish your prediction market and earn creator fees.",
    cta: "login with demo account"
  },
  profile: {
    title: "View your profile",
    description: "Login to see your stats, history, and achievements.",
    cta: "login with demo account"
  }
} as const;

type AuthPromptReason = keyof typeof authPrompts | null;

/**
 * AuthModal Component
 *
 * Displays context-aware authentication prompts to guide users through login/signup
 * Phase 1: Demo login only
 * Phase 2: Email/password + social login
 * Phase 3: Wallet connect options
 */
export function AuthModal() {
  const showAuthModal = useStore(state => state.showAuthModal);
  const authPromptReason = useStore(state => state.authPromptReason) as AuthPromptReason;
  const setShowAuthModal = useStore(state => state.setShowAuthModal);
  const demoLogin = useStore(state => state.demoLogin);

  const { connect: connectWallet } = useWalletConnection();

  const handleDemoLogin = () => {
    demoLogin();
    setShowAuthModal(false);

    // Restore modal state that was open before auth prompt
    const restoreModalStateAfterAuth = useStore.getState().restoreModalStateAfterAuth;
    restoreModalStateAfterAuth();

    // Get fresh user data after login
    const { balance } = useStore.getState();

    // Show success toast
    toast.success(
      `Welcome 👋 you are in demo mode`,
      `Balance: $${balance.toFixed(0)}`
    );
  };

  const handleWalletConnect = () => {
    connectWallet();
    setShowAuthModal(false);

    // Restore modal state that was open before auth prompt
    const restoreModalStateAfterAuth = useStore.getState().restoreModalStateAfterAuth;
    restoreModalStateAfterAuth();
  };

  const handleClose = (open: boolean) => {
    setShowAuthModal(open);

    // If user cancels login, restore the previous modal state
    if (!open) {
      const restoreModalStateAfterAuth = useStore.getState().restoreModalStateAfterAuth;
      restoreModalStateAfterAuth();
    }
  };

  // Get prompt content based on reason, fallback to prediction if reason is invalid
  const prompt = authPromptReason && authPromptReason in authPrompts
    ? authPrompts[authPromptReason]
    : authPrompts.prediction;

  return (
    <Dialog open={showAuthModal} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{prompt.title}</DialogTitle>
          <DialogDescription className="text-text-secondary text-base">
            {prompt.description}
          </DialogDescription>
        </DialogHeader>

        {/* Phase 1: Simple demo login */}
        <div className="space-y-4 pt-4">
          <Button
            onClick={handleDemoLogin}
            variant="gradient"
            size="touch"
            className="w-full rounded-full font-bold"
          >
            {prompt.cta}
          </Button>

          {/* OR Divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-border-default"></div>
            <span className="text-xs text-text-tertiary uppercase tracking-wider">OR</span>
            <div className="flex-1 border-t border-border-default"></div>
          </div>

          {/* Wallet Connect Button */}
          <Button
            onClick={handleWalletConnect}
            variant="outline"
            size="touch"
            className="w-full rounded-full font-bold"
          >
            Connect Your Wallet
          </Button>

          <p className="text-xs text-center text-text-tertiary">
            Demo mode: Creates account with $1000 starting balance
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
