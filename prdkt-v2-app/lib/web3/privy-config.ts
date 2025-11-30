import { bscTestnet } from 'viem/chains';
import type { PrivyClientConfig } from '@privy-io/react-auth';

export const privyConfig: PrivyClientConfig = {
  appearance: {
    theme: 'dark',
    accentColor: '#25F4EE',
    logo: '/icon-192.png',
    walletChainType: 'ethereum-only',
  },
  loginMethods: ['wallet'],
  defaultChain: bscTestnet,
  supportedChains: [bscTestnet],
};

export { bscTestnet };
