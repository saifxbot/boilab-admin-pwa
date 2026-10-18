import { test, expect } from './fixtures/test';

test('dashboard renders the overview stats', async ({ page, loginAs }) => {
  await loginAs('ADMIN');
  await page.goto('/dashboard');

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // All three stat sections render from the stubbed overview.
  await expect(page.getByRole('heading', { name: 'Books' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Feedback' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Users & jobs' }),
  ).toBeVisible();

  // The Users stat shows the stubbed total of 10 (unique on the page).
  await expect(page.getByText('10', { exact: true })).toBeVisible();
});
