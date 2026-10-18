/**
 * Fixed, deterministic config values used by both the Playwright web server
 * (see playwright.config.ts) and the test fixtures. These never point at a real
 * backend or a real Cognito pool — the backend API is stubbed via page.route
 * and the OIDC session is injected directly into sessionStorage.
 */
export const TEST_ENV = {
  // The app runs on a dedicated port so it never clashes with a developer's
  // own `npm run dev` on 3001.
  port: 3101,
  apiBaseUrl: 'http://localhost:3000',
  cognito: {
    authority: 'https://cognito.test/pool',
    clientId: 'test-client',
    hostedUi: 'https://hosted.cognito.test',
    redirectUri: 'http://localhost:3101/auth/callback',
    postLogoutRedirectUri: 'http://localhost:3101',
    scope: 'openid email profile',
  },
} as const;

export const BASE_URL = `http://localhost:${TEST_ENV.port}`;

/** sessionStorage key oidc-client-ts uses for the persisted user. */
export const OIDC_STORAGE_KEY = `oidc.user:${TEST_ENV.cognito.authority}:${TEST_ENV.cognito.clientId}`;
