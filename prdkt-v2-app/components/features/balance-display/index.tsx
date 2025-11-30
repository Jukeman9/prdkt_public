'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useStore, selectUserBalance } from '@/lib/store';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { WalletButton } from '@/components/features/wallet-connect/wallet-button';

export function BalanceDisplay() {
  const balance = useStore(selectUserBalance);
  const isAuthenticated = useStore(state => state.isAuthenticated);
  const isWalletConnected = useStore(state => state.isWalletConnected);
  const setShowAuthModal = useStore(state => state.setShowAuthModal);
  const setAuthPromptReason = useStore(state => state.setAuthPromptReason);
  const logout = useStore(state => state.logout);

  // Demo user = authenticated but no wallet connected
  const isDemoUser = isAuthenticated && !isWalletConnected;

  const [previousBalance, setPreviousBalance] = useState(balance);
  const [changeDirection, setChangeDirection] = useState<'up' | 'down' | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const [isInitialRender, setIsInitialRender] = useState(true);

  // Animated balance value - start from 0 on first render
  const spring = useSpring(isInitialRender ? 0 : balance, {
    stiffness: 90,
    damping: 30,
  });

  const displayBalance = useTransform(spring, (value) => {
    return `$${value.toFixed(2)}`;
  });

  // Track balance changes for color feedback
  useEffect(() => {
    if (balance !== previousBalance) {
      // Determine direction
      if (balance > previousBalance) {
        setChangeDirection('up');
      } else if (balance < previousBalance) {
        setChangeDirection('down');
      }

      // Clear direction after animation
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setChangeDirection(null);
      }, 2000);

      setPreviousBalance(balance);
    }
  }, [balance, previousBalance]);

  // Trigger initial animation from 0 to balance on first render
  useEffect(() => {
    if (isInitialRender && isAuthenticated && balance > 0) {
      // Trigger animation from 0 to current balance
      spring.set(balance);
      setIsInitialRender(false);
      setChangeDirection('up'); // Show green color for initial login

      // Clear direction after animation
      timeoutRef.current = setTimeout(() => {
        setChangeDirection(null);
      }, 2000);
    }
  }, [isInitialRender, isAuthenticated, balance, spring]);

  // Update spring value on subsequent balance changes
  useEffect(() => {
    if (!isInitialRender) {
      spring.set(balance);
    }
  }, [balance, spring, isInitialRender]);

  // Cleanup timeout
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const colorClass =
    changeDirection === 'up'
      ? 'text-neon-lime-bright'
      : changeDirection === 'down'
      ? 'text-red-bright'
      : 'text-white';

  const handleLoginClick = () => {
    setAuthPromptReason(null); // No specific reason, just general login
    setShowAuthModal(true);
  };

  // Show login pill for guests
  if (!isAuthenticated) {
    return (
      <button
        onClick={handleLoginClick}
        className="px-4 py-2 rounded-full bg-gradient-primary text-black text-sm font-bold hover:opacity-90 transition-all duration-150 shadow-lg"
      >
        login or sign up
      </button>
    );
  }

  const handleLogout = () => {
    logout(); // Resets to initialState (guest mode)
  };

  // Show balance for authenticated users
  return (
    <div className="flex items-center gap-3">
      {/* Logout button - only for demo users */}
      {isDemoUser && (
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-full bg-gradient-primary text-black text-sm font-bold hover:opacity-90 transition-all duration-150 shadow-lg"
        >
          log out
        </button>
      )}

      {/* Wallet button - for wallet-connected users */}
      {isWalletConnected && <WalletButton />}

      {/* Balance display */}
      <div className="flex items-center gap-2">
        <div className="text-right">
          <div className="text-[10px] text-text-secondary uppercase tracking-wider">
            Balance
          </div>
          <motion.div
            className={`text-xl font-bold font-mono transition-colors duration-300 ${colorClass}`}
            layout
          >
            <motion.span>{displayBalance}</motion.span>
          </motion.div>
        </div>

        {/* Change indicator */}
        {changeDirection && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className={changeDirection === 'up' ? 'text-neon-lime-bright' : 'text-red-bright'}
          >
            {changeDirection === 'up' ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
