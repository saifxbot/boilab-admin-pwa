import { test, expect } from './fixtures/test';

test.describe('version validation', () => {
  test('runs validation and shows results', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    const row = page.getByRole('row', { name: /v1\.0/ });
    await expect(row).toBeVisible();
    await expect(row.getByText('none')).toBeVisible();

    await row.getByRole('button', { name: 'Validate' }).click();

    await expect(
      page.getByRole('heading', { name: 'Validate v1.0' }),
    ).toBeVisible();
    // Results come back from the stubbed job.
    await expect(page.getByRole('cell', { name: 'EPUBCheck' })).toBeVisible();
    await expect(page.getByRole('cell', { name: /PASSED/ })).toBeVisible();

    await page.getByRole('button', { name: 'Done' }).click();

    // The version's validation badge flips to passed.
    await expect(row.getByText('passed')).toBeVisible();
  });

  test('a REVIEWER has no Validate action', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/books/book-gitanjali');

    const row = page.getByRole('row', { name: /v1\.0/ });
    await expect(row).toBeVisible();
    await expect(row.getByRole('button', { name: 'Validate' })).toHaveCount(0);
  });
});
