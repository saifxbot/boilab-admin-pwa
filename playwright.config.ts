import { defineConfig, devices } from '@playwright/test';
import { TEST_ENV, BASE_URL } from './e2e/test-env';

/**
 * E2E runs the real app in a real browser. The backend API is stubbed per-test
 * (page.route) and the OIDC session is injected, so the suite is deterministic
 * and needs neither a live backend nor a real Cognito pool.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Its own distDir so it can coexist with a developer's running `next dev`.
    command: `next dev -p ${TEST_ENV.port}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_DIST_DIR: '.next-e2e',
      NEXT_PUBLIC_API_BASE_URL: TEST_ENV.apiBaseUrl,
      NEXT_PUBLIC_COGNITO_AUTHORITY: TEST_ENV.cognito.authority,
      NEXT_PUBLIC_COGNITO_CLIENT_ID: TEST_ENV.cognito.clientId,
      NEXT_PUBLIC_COGNITO_HOSTED_UI: TEST_ENV.cognito.hostedUi,
      NEXT_PUBLIC_REDIRECT_URI: TEST_ENV.cognito.redirectUri,
      NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI:
        TEST_ENV.cognito.postLogoutRedirectUri,
      NEXT_PUBLIC_COGNITO_SCOPE: TEST_ENV.cognito.scope,
    },
  },
});
