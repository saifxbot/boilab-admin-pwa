import { test, expect } from './fixtures/test';

test.describe('book versions', () => {
  test('lists a version on the book detail', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    await expect(page.getByRole('heading', { name: 'Versions' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'v1.0' })).toBeVisible();
  });

  test('uploads a new version (upload → complete → create)', async ({
    page,
    loginAs,
  }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    // Wait for the section to hydrate.
    await expect(page.getByRole('cell', { name: 'v1.0' })).toBeVisible();

    await page.getByRole('button', { name: 'Upload new version' }).click();
    await expect(
      page.getByRole('heading', { name: 'Upload new version' }),
    ).toBeVisible();

    await page.getByLabel('EPUB file').setInputFiles({
      name: 'book.epub',
      mimeType: 'application/epub+zip',
      buffer: Buffer.from('fake-epub-bytes'),
    });
    await page.getByLabel('Version label').fill('v2.0');
    await page.getByRole('button', { name: 'Upload' }).click();

    await expect(page.getByRole('cell', { name: 'v2.0' })).toBeVisible();
  });

  test('an EDITOR attaches a version EPUB for reading', async ({
    page,
    loginAs,
  }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    const row = page.getByRole('row', { name: /v1\.0/ });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Attach EPUB' }).click();

    await expect(page.getByText('Attached for reading.')).toBeVisible();
  });

  test('a REVIEWER cannot upload versions', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/books/book-gitanjali');

    await expect(page.getByRole('cell', { name: 'v1.0' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Upload new version' }),
    ).toHaveCount(0);
  });
});
