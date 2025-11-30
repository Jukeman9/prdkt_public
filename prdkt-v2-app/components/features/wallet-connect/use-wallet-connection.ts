'use client';

import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useStore } from '@/lib/store';
import { useEffect, useRef } from 'react';
import { fetchBNBBalance } from '@/lib/web3/fetch-balance';
import { toast } from '@/components/ui/custom-toast';

export function useWalletConnection() {
  const { authenticated, login, logout } = usePrivy();
  const { wallets } = useWallets();

  const connectWallet = useStore(state => state.connectWallet);
  const disconnectWallet = useStore(state => state.disconnectWallet);
  const setWalletBalance = useStore(state => state.setWalletBalance);
  const walletAddress = useStore(state => state.walletAddress);
  const isAuthenticated = useStore(state => state.isAuthenticated);
  const demoLogin = useStore(state => state.demoLogin);
  const userLogout = useStore(state => state.logout);
  const hasShownToast = useRef(false);

  // Get first connected wallet
  const wallet = wallets[0];
  const address = wallet?.address;

  // Custom disconnect that logs out from both Privy and demo mode
  const handleDisconnect = async () => {
    await logout(); // Disconnect wallet from Privy
    userLogout(); // Logout from demo mode
  };

  // Sync wallet connection state with Zustand
  useEffect(() => {
    if (authenticated && address) {
      // Auto-login to demo mode if not already authenticated
      if (!isAuthenticated) {
        demoLogin();

        // Show success toast (only once)
        if (!hasShownToast.current) {
          hasShownToast.current = true;
          const { balance } = useStore.getState();
          toast.success(
            `Welcome 👋 you are in demo mode`,
            `Balance: $${balance.toFixed(0)}`
          );
        }
      }

      connectWallet(address);

      // Fetch balance
      fetchBNBBalance(address).then(balance => {
        setWalletBalance(balance);
      });
    } else if (!authenticated && walletAddress) {
      disconnectWallet();
      hasShownToast.current = false; // Reset for next connection
    }
  }, [authenticated, address, walletAddress, isAuthenticated, connectWallet, disconnectWallet, setWalletBalance, demoLogin]);

  return {
    isConnected: authenticated && !!address,
    address: address || null,
    connect: login,
    disconnect: handleDisconnect,
  };
}
