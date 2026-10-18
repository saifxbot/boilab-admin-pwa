import { test, expect } from './fixtures/test';

test.describe('languages', () => {
  test('lists seeded languages', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/languages');

    await expect(
      page.getByRole('heading', { name: 'Languages' }),
    ).toBeVisible();
    await expect(page.getByRole('row', { name: /Bengali/ })).toBeVisible();
    await expect(page.getByRole('row', { name: /English/ })).toBeVisible();
  });

  test('creates a new language', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/languages');

    await page.getByRole('button', { name: 'New language' }).click();
    await expect(
      page.getByRole('heading', { name: 'New language' }),
    ).toBeVisible();

    await page.getByLabel('Code').fill('fr');
    await page.getByLabel('Name', { exact: true }).fill('French');
    await page.getByLabel('Display order').fill('3');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(page.getByRole('cell', { name: 'French' })).toBeVisible();
  });

  test('archives a language', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/languages');

    const row = page.getByRole('row', { name: /English/ });
    await row.getByRole('button', { name: 'Archive' }).click();

    await expect(row.getByText('Archived')).toBeVisible();
    await expect(row.getByRole('button', { name: 'Restore' })).toBeVisible();
  });
});
