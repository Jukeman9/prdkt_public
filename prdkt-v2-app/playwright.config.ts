import { defineConfig } from '@playwright/test';

/**
 * Playwright Configuration for PRDKT Color Migration Visual Testing
 *
 * Purpose: Automated visual regression testing during color system migration
 * - Mobile-first viewport (iPhone X dimensions)
 * - Screenshot comparison with 20% threshold (allows intentional color changes)
 * - Chromium only (faster, sufficient for color verification)
 */
export default defineConfig({
  testDir: './tests/visual',

  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Opt out of parallel tests for consistent screenshots
  workers: 1,

  // Reporter to use
  reporter: [
    ['html', { open: 'never' }],
    ['list']
  ],

  use: {
    // Base URL to use in actions like `await page.goto('/')`
    baseURL: 'http://localhost:3000',

    // Screenshot on failure only (to debug issues)
    screenshot: 'only-on-failure',

    // Collect trace when retrying the failed test
    trace: 'on-first-retry',

    // Viewport size: iPhone X dimensions (375x812)
    viewport: { width: 375, height: 812 },

    // Mobile user agent string
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',

    // Mobile settings
    isMobile: true,
    hasTouch: true,
  },

  // Configure projects for browsers
  projects: [
    {
      name: 'chromium',
      use: {
        // Chromium-specific settings (no webkit device preset)
        viewport: { width: 375, height: 812 },
      },
    },
  ],

  // Run your local dev server before starting the tests
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120000, // 2 minutes to start dev server
  },
});
