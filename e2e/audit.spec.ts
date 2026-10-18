import { test, expect } from './fixtures/test';

test.describe('audit logs', () => {
  test('an ADMIN lists and inspects an entry', async ({ page, loginAs }) => {
    await loginAs('ADMIN');
    await page.goto('/audit');

    await expect(
      page.getByRole('heading', { name: 'Audit logs' }),
    ).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'book.publish' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'View' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Before/after diff is shown as JSON.
    await expect(dialog.getByText('"PUBLISHED"')).toBeVisible();
    await expect(dialog.getByText('req-1')).toBeVisible();
  });

  test('a REVIEWER is blocked from audit logs', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/audit');

    await expect(page.getByText(/don.t have access/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Audit logs' })).toHaveCount(
      0,
    );
  });
});
