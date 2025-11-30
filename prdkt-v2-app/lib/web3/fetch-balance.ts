import { createPublicClient, http, formatEther } from 'viem';
import { bscTestnet } from './privy-config';

const publicClient = createPublicClient({
  chain: bscTestnet,
  transport: http(
    process.env.NEXT_PUBLIC_BNB_TESTNET_RPC ||
    'https://data-seed-prebsc-1-s1.binance.org:8545'
  ),
});

/**
 * Fetch native BNB balance for an address
 * @param address - Ethereum address (0x...)
 * @returns Balance in BNB (formatted string)
 */
export async function fetchBNBBalance(address: string): Promise<string> {
  try {
    const balanceWei = await publicClient.getBalance({
      address: address as `0x${string}`
    });

    // Convert wei to BNB (18 decimals)
    const balanceBNB = formatEther(balanceWei);

    // Format to 4 decimal places
    return parseFloat(balanceBNB).toFixed(4);
  } catch (error) {
    console.error('Error fetching BNB balance:', error);
    return '0.0000';
  }
}
