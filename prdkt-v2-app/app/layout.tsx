'use client';

import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { DemoControls } from '@/components/features/demo-controls';
import { KeyboardShortcutsProvider } from '@/components/features/keyboard-shortcuts-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { AuthModal } from '@/components/features/auth/auth-modal';
import { Analytics } from '@vercel/analytics/next';
import { Toaster } from 'sonner';
import { PrivyWrapper } from '@/components/providers/privy-wrapper';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { toast } from '@/components/ui/custom-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

// Note: Client components can't export metadata/viewport in Next.js 15
// Metadata moved to head tags in JSX below

function ToastDismissOnNavigation() {
  const pathname = usePathname();

  useEffect(() => {
    // Dismiss all toasts when route changes
    toast.dismiss();
  }, [pathname]);

  return null;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content="#25F4EE" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="PRDKT" />
        <title>PRDKT - Predict anything. Win real money.</title>
        <meta name="description" content="Social media prediction market. Swipe, predict, win, share" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon.svg" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta property="og:title" content="PRDKT - Predict anything. Win real money." />
        <meta property="og:description" content="Social media prediction market. Swipe, predict, win, share" />
        <meta property="og:url" content="/" />
        <meta property="og:site_name" content="PRDKT" />
        <meta property="og:image" content="/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="PRDKT - Predict anything. Win real money." />
        <meta name="twitter:description" content="Social media prediction market. Swipe, predict, win, share." />
        <meta name="twitter:image" content="/twitter-image.png" />
        <meta name="twitter:creator" content="@PRDKTit" />
        <meta name="twitter:site" content="@PRDKTit" />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
        <PrivyWrapper>
          <ErrorBoundary>
            <KeyboardShortcutsProvider />
            <ToastDismissOnNavigation />
            <main>
              {children}
            </main>
            <DemoControls />
            <AuthModal />
          </ErrorBoundary>
          <Toaster
            position="top-center"
            offset="76px"
            visibleToasts={1}
            toastOptions={{
              unstyled: true,
              classNames: {
                toast: 'w-full max-w-md',
              },
            }}
          />
          <Analytics />
          <div id="modal-root" />
        </PrivyWrapper>
      </body>
    </html>
  );
}
