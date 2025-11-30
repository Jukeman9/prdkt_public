'use client';

import { useState } from 'react';
import { Copy, Check, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WalletDropdownProps {
  address: string;
  balance: string | null;
  onDisconnect: () => void;
  onClose: () => void;
}

export function WalletDropdown({
  address,
  balance,
  onDisconnect,
  onClose
}: WalletDropdownProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDisconnect = () => {
    onDisconnect();
    onClose();
  };

  return (
    <div className="absolute top-full right-0 mt-2 w-64 bg-surface-raised border border-border-default rounded-xl shadow-lg overflow-hidden z-dropdown">
      {/* Address row with copy button */}
      <div className="p-4 border-b border-border-default">
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm text-text-primary">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
          <button
            onClick={handleCopy}
            className="p-1.5 hover:bg-surface transition-colors rounded"
          >
            {copied ? (
              <Check className="w-4 h-4 text-neon-lime-bright" />
            ) : (
              <Copy className="w-4 h-4 text-text-secondary" />
            )}
          </button>
        </div>

        {/* BNB Balance */}
        <div className="mt-2 text-xs text-text-secondary">
          BNB: {balance || '0.0000'} tBNB
        </div>
      </div>

      {/* Disconnect button */}
      <div className="p-2">
        <Button
          onClick={handleDisconnect}
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-bright hover:bg-red-bright/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect Wallet
        </Button>
      </div>
    </div>
  );
}
