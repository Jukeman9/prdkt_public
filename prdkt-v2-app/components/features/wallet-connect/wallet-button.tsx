'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useWalletConnection } from './use-wallet-connection';
import { WalletAvatar } from './wallet-avatar';
import { WalletDropdown } from './wallet-dropdown';
import { useStore } from '@/lib/store';

export function WalletButton() {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { isConnected, address, disconnect } = useWalletConnection();
  const walletBalance = useStore(state => state.walletBalance);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Only show wallet button if connected
  if (!isConnected) {
    return null;
  }

  // Connected state
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="
          flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5
          bg-surface border-2 border-neon-cyan
          rounded-full font-medium text-sm sm:text-base
          text-text-primary
          hover:bg-surface-raised transition-colors
        "
      >
        {/* Blockie avatar */}
        <WalletAvatar address={address!} size={24} />

        {/* Shortened address */}
        <span className="font-mono">
          {address!.slice(0, 5)}...{address!.slice(-5)}
        </span>

        {/* Dropdown icon */}
        <ChevronDown
          className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown menu */}
      {showDropdown && (
        <WalletDropdown
          address={address!}
          balance={walletBalance}
          onDisconnect={disconnect}
          onClose={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}
