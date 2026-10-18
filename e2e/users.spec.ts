import { test, expect } from './fixtures/test';

test.describe('users', () => {
  test('an ADMIN lists users', async ({ page, loginAs }) => {
    await loginAs('ADMIN');
    await page.goto('/users');

    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'reader@example.com' }),
    ).toBeVisible();
  });

  test('an ADMIN suspends and unsuspends a user', async ({ page, loginAs }) => {
    await loginAs('ADMIN');
    await page.goto('/users');

    await page.getByRole('button', { name: 'View' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Suspend' }).click();
    await dialog.getByLabel('Reason').fill('Spam');
    await dialog.getByRole('button', { name: 'Confirm suspend' }).click();

    await expect(dialog).toHaveCount(0);
    await expect(page.getByText('suspended', { exact: true })).toBeVisible();

    // Re-open and unsuspend.
    await page.getByRole('button', { name: 'View' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Unsuspend' })
      .click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText('active', { exact: true })).toBeVisible();
  });

  test('a REVIEWER is blocked from the users page', async ({
    page,
    loginAs,
  }) => {
    await loginAs('REVIEWER');
    await page.goto('/users');

    await expect(page.getByText(/don.t have access/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Users' })).toHaveCount(0);
  });
});
