import { test as base } from '@playwright/test';
import { StubBackend } from './stub-backend';
import { OIDC_STORAGE_KEY } from '../test-env';

export type StaffRole = 'REVIEWER' | 'EDITOR' | 'ADMIN' | 'SUPER_ADMIN';

/** A serialized oidc-client-ts User, as it lives in sessionStorage. */
function makeUser(groups: StaffRole[]) {
  const expiresAt = Math.floor(Date.now() / 1000) + 86_400;
  return {
    id_token: 'test-id-token',
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    token_type: 'Bearer',
    scope: 'openid email profile',
    profile: {
      sub: 'test-sub',
      email: 'staff@boilab.test',
      'cognito:username': 'staff',
      'cognito:groups': groups,
    },
    expires_at: expiresAt,
  };
}

interface Fixtures {
  backend: StubBackend;
  loginAs: (role: StaffRole | StaffRole[]) => Promise<void>;
}

export const test = base.extend<Fixtures>({
  backend: async ({}, use) => {
    await use(new StubBackend());
  },

  // Every test gets the stubbed backend wired up automatically.
  page: async ({ page, backend }, use) => {
    await page.route('**/api/v1/**', (route) => backend.handle(route));
    // Presigned storage uploads (PUT straight to the bucket) succeed with an ETag.
    await page.route('https://storage.test/**', (route) =>
      route.fulfill({ status: 200, headers: { etag: '"stub-etag"' } }),
    );
    await use(page);
  },

  // Call before navigating to inject an authenticated OIDC session.
  loginAs: async ({ page }, use) => {
    await use(async (role) => {
      const groups = Array.isArray(role) ? role : [role];
      await page.addInitScript(
        ([key, value]) => {
          window.sessionStorage.setItem(key, value);
        },
        [OIDC_STORAGE_KEY, JSON.stringify(makeUser(groups))] as const,
      );
    });
  },
});

export { expect } from '@playwright/test';
