'use client';

import { blo } from 'blo';

interface WalletAvatarProps {
  address: string;
  size?: number;
}

export function WalletAvatar({ address, size = 24 }: WalletAvatarProps) {
  return (
    <img
      src={blo(address as `0x${string}`)}
      alt={`Avatar for ${address}`}
      className="rounded-full border border-neon-cyan/20"
      width={size}
      height={size}
    />
  );
}
