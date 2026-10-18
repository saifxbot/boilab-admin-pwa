import { test, expect } from './fixtures/test';

test.describe('feedback moderation', () => {
  test('lists feedback with category labels', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/feedback');

    await expect(page.getByRole('heading', { name: 'Feedback' })).toBeVisible();
    await expect(
      page.getByRole('cell', { name: 'Typo', exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Typo on page 3.')).toBeVisible();
  });

  test('an EDITOR accepts feedback', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/feedback');

    await page.getByRole('button', { name: 'Review' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Typo on page 3.')).toBeVisible();

    await page.getByRole('button', { name: 'Accept' }).click();
    await page.getByRole('button', { name: 'Confirm accept' }).click();

    // Dialog closes; the row now shows the accepted status.
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText('accepted', { exact: true })).toBeVisible();
  });

  test('a REVIEWER cannot moderate', async ({ page, loginAs }) => {
    await loginAs('REVIEWER');
    await page.goto('/feedback');

    await page.getByRole('button', { name: 'Review' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Accept' })).toHaveCount(0);
  });
});
