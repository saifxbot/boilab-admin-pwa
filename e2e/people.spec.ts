import { test, expect } from './fixtures/test';

test.describe('people', () => {
  test('switches between authors and translators', async ({
    page,
    loginAs,
  }) => {
    await loginAs('EDITOR');
    await page.goto('/people');

    await expect(
      page.getByRole('cell', { name: 'Rabindranath Tagore' }),
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'Kazi Nazrul Islam' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Translators' }).click();
    await expect(
      page.getByRole('cell', { name: 'William Radice' }),
    ).toBeVisible();
  });

  test('creates an author', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/people');

    await page.getByRole('button', { name: 'New author' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Jibanananda Das');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(
      page.getByRole('cell', { name: 'Jibanananda Das' }),
    ).toBeVisible();
  });
});
