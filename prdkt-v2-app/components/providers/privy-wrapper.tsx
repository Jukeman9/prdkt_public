'use client';

import { PrivyProvider } from '@privy-io/react-auth';
import { privyConfig } from '@/lib/web3/privy-config';
import { ReactNode } from 'react';

interface PrivyWrapperProps {
  children: ReactNode;
}

export function PrivyWrapper({ children }: PrivyWrapperProps) {
  // Get Privy app ID from environment
  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  // If no Privy app ID is configured (e.g., during build/prerender),
  // render children without Privy provider to prevent initialization errors
  if (!privyAppId || privyAppId.trim() === '') {
    return <>{children}</>;
  }

  // Always render PrivyProvider - it's designed to handle SSR
  // The provider renders during SSR as static HTML, then hydrates on client
  // This ensures consistent HTML structure and prevents hydration mismatches
  return (
    <PrivyProvider appId={privyAppId} config={privyConfig}>
      {children}
    </PrivyProvider>
  );
}
