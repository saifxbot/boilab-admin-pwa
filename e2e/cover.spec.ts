import { test, expect } from './fixtures/test';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M8AAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
  'base64',
);

test.describe('book cover', () => {
  test('an EDITOR uploads a cover', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');

    await expect(page.getByRole('heading', { name: 'Cover' })).toBeVisible();

    await page.getByLabel('Cover image').setInputFiles({
      name: 'cover.png',
      mimeType: 'image/png',
      buffer: PNG,
    });
    await page.getByRole('button', { name: 'Upload cover' }).click();

    await expect(page.getByText('Cover updated.')).toBeVisible();
  });

  test('a REVIEWER sees no cover upload', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/books/book-gitanjali');

    await expect(page.getByRole('heading', { name: 'Versions' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cover' })).toHaveCount(0);
  });
});
