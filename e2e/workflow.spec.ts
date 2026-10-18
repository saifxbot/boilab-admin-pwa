import { test, expect } from './fixtures/test';

test.describe('publishing workflow', () => {
  test('an ADMIN publishes an approved book', async ({ page, loginAs }) => {
    await loginAs('ADMIN');
    await page.goto('/books/book-approved');

    await expect(
      page.getByRole('heading', { name: 'The Postmaster' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Publish The Postmaster' }),
    ).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Publish', exact: true })
      .click();

    // Status flips to Published; Unpublish becomes available.
    await expect(page.getByRole('button', { name: 'Unpublish' })).toBeVisible();
  });

  test('an ADMIN unpublishes with a required reason', async ({
    page,
    loginAs,
  }) => {
    await loginAs('ADMIN');
    await page.goto('/books/book-gitanjali');

    await page.getByRole('button', { name: 'Unpublish' }).click();
    await expect(
      page.getByRole('heading', { name: 'Unpublish book' }),
    ).toBeVisible();

    // Reason is required.
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Unpublish' })
      .click();
    await expect(
      page.getByText('A reason is required.', { exact: true }),
    ).toBeVisible();

    await page.getByLabel('Reason').fill('Rights expired');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Unpublish' })
      .click();

    await expect(
      page.getByRole('button', { name: 'Publish', exact: true }),
    ).toBeVisible();
  });

  test('an EDITOR sees no workflow actions', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-approved');

    await expect(
      page.getByRole('heading', { name: 'The Postmaster' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Publish', exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Unpublish' })).toHaveCount(
      0,
    );
  });
});
