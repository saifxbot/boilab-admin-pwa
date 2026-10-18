import { test, expect } from './fixtures/test';

test.describe('home sections', () => {
  test('lists seeded sections', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/home');

    await expect(
      page.getByRole('heading', { name: 'Home sections' }),
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'Featured', exact: true }),
    ).toBeVisible();
  });

  test('creates a section', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/home');

    await page.getByRole('button', { name: 'New section' }).click();
    await expect(
      page.getByRole('heading', { name: 'New section' }),
    ).toBeVisible();

    await page.getByLabel('Key').fill('new-releases');
    await page.getByLabel('Title').fill('New Releases');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(
      page.getByRole('cell', { name: 'New Releases' }),
    ).toBeVisible();
  });

  test('manages the ordered book list', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/home');

    const row = page.getByRole('row', { name: /Featured/ });
    await row.getByRole('button', { name: 'Books' }).click();

    await expect(
      page.getByRole('heading', { name: 'Manage books' }),
    ).toBeVisible();
    // Seeded book resolves to its title.
    await expect(page.getByText('Gitanjali')).toBeVisible();

    // Add another book from the catalog, then save.
    await page
      .getByLabel('Add a book')
      .selectOption({ label: 'The Postmaster' });
    await expect(page.getByText('The Postmaster')).toBeVisible();
    await page.getByRole('button', { name: 'Save books' }).click();

    await expect(
      page.getByRole('heading', { name: 'Manage books' }),
    ).toHaveCount(0);
  });

  test('a REVIEWER sees no editing controls', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/home');

    await expect(
      page.getByRole('cell', { name: 'Featured', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'New section' })).toHaveCount(
      0,
    );
    await expect(page.getByRole('button', { name: 'Books' })).toHaveCount(0);
  });
});
