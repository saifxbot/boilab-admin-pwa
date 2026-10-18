import { test, expect } from './fixtures/test';

test.describe('role-based access', () => {
  test('a REVIEWER can read but sees no write controls', async ({
    page,
    loginAs,
  }) => {
    await loginAs('REVIEWER');
    await page.goto('/languages');

    // Can see the list…
    await expect(page.getByRole('cell', { name: 'Bengali' })).toBeVisible();
    // …but not the create or row-action buttons.
    await expect(
      page.getByRole('button', { name: 'New language' }),
    ).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });

  test('a REVIEWER is blocked from the EDITOR-only new-book page', async ({
    page,
    loginAs,
  }) => {
    await loginAs('REVIEWER');
    await page.goto('/books/new');

    await expect(page.getByText(/don.t have access/i)).toBeVisible();
    await expect(page.getByText(/requires EDITOR/)).toBeVisible();
    await expect(page.getByLabel('Title')).toHaveCount(0);
  });

  test('an EDITOR sees write controls', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books');

    await expect(page.getByRole('link', { name: 'New book' })).toBeVisible();
  });
});
