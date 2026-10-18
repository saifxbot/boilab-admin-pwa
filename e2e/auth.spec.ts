import { test, expect } from './fixtures/test';

test.describe('authentication guard', () => {
  test('redirects an unauthenticated visitor away from a protected page', async ({
    page,
  }) => {
    await page.goto('/dashboard');
    // The guard shows the signing-in / error screen and never the dashboard.
    await expect(page.getByText(/Signing you in|Sign-in error/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toHaveCount(
      0,
    );
  });

  test('lets an authenticated staff member in', async ({ page, loginAs }) => {
    await loginAs('ADMIN');
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
    await expect(page.getByText('staff@boilab.test')).toBeVisible();
  });
});
