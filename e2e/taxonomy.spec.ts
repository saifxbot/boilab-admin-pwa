import { test, expect } from './fixtures/test';

test.describe('taxonomy', () => {
  test('switches between genre/theme/mood tabs', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/taxonomy');

    await expect(
      page.getByRole('cell', { name: 'Fiction', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'History', exact: true }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Themes' }).click();
    await expect(
      page.getByRole('cell', { name: 'Love', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'War', exact: true }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Moods' }).click();
    await expect(
      page.getByRole('cell', { name: 'Uplifting', exact: true }),
    ).toBeVisible();
  });

  test('creates a genre', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/taxonomy');

    await page.getByRole('button', { name: 'New genre' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Poetry');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(
      page.getByRole('cell', { name: 'Poetry', exact: true }),
    ).toBeVisible();
  });

  test('archives and reveals an archived genre', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/taxonomy');

    const row = page.getByRole('row', { name: /Fiction/ });
    await row.getByRole('button', { name: 'Archive' }).click();

    // With the default (active-only) filter it disappears.
    await expect(
      page.getByRole('cell', { name: 'Fiction', exact: true }),
    ).toHaveCount(0);

    // Revealing archived brings it back.
    await page.getByLabel('Show archived').check();
    await expect(
      page.getByRole('cell', { name: 'Fiction', exact: true }),
    ).toBeVisible();
  });
});
