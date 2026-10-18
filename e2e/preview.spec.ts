import { test, expect } from './fixtures/test';

test.describe('preview settings', () => {
  test('an EDITOR configures percentage preview', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    await expect(
      page.getByRole('heading', { name: 'Preview settings' }),
    ).toBeVisible();

    await page.getByLabel('Preview enabled').check();
    await page.getByLabel('Percentage').fill('25');
    await page.getByRole('button', { name: 'Save preview settings' }).click();

    await expect(page.getByText('Saved.')).toBeVisible();
  });

  test('switching to sample-file mode requires a file id', async ({
    page,
    loginAs,
  }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    await expect(
      page.getByRole('heading', { name: 'Preview settings' }),
    ).toBeVisible();
    await page.getByLabel('Mode').selectOption('SAMPLE_FILE');
    await page.getByRole('button', { name: 'Save preview settings' }).click();
    await expect(page.getByText('A sample file id is required.')).toBeVisible();

    await page.getByLabel('Sample file id').fill('file-123');
    await page.getByRole('button', { name: 'Save preview settings' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
  });

  test('a REVIEWER sees read-only preview settings', async ({
    page,
    loginAs,
  }) => {
    await loginAs('REVIEWER');
    await page.goto('/books/book-gitanjali');

    await expect(
      page.getByRole('heading', { name: 'Preview settings' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Save preview settings' }),
    ).toHaveCount(0);
  });
});
