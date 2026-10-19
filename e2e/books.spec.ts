import { test, expect } from './fixtures/test';

test.describe('books', () => {
  test('an ADMIN sees status and archives a book from the list', async ({
    page,
    loginAs,
  }) => {
    await loginAs('ADMIN');
    await page.goto('/books');

    const row = page.getByRole('row', { name: /Gitanjali/ });
    await expect(row.getByText('Published')).toBeVisible();

    page.once('dialog', (d) => d.accept());
    await row.getByRole('button', { name: 'Archive' }).click();

    // Status badge flips to Archived (and the row action becomes a label).
    await expect(row.getByText('Archived', { exact: true })).toBeVisible();
  });

  test('lists books and opens a detail view', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books');

    await expect(page.getByRole('heading', { name: 'Books' })).toBeVisible();
    // A book with no authors still renders (the API omits the field).
    await expect(
      page.getByRole('link', { name: 'The Postmaster' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Gitanjali' }).click();

    await expect(page).toHaveURL(/\/books\/book-gitanjali$/);
    await expect(
      page.getByRole('heading', { name: 'Gitanjali' }),
    ).toBeVisible();
    // Wait for the list page to unmount so assertions are unambiguous.
    await expect(page.getByRole('heading', { name: 'Books' })).toHaveCount(0);

    await expect(
      page.getByText('A collection of devotional poems.'),
    ).toBeVisible();
    // Language ids resolve to names (reading language is English).
    await expect(page.getByText('English (en)')).toBeVisible();
    // The detail renders associations as <span> chips (the list uses <td>).
    await expect(
      page.locator('span').filter({ hasText: 'Rabindranath Tagore' }),
    ).toBeVisible();
    await expect(
      page.locator('span').filter({ hasText: /^Fiction$/ }),
    ).toBeVisible();
  });

  test('creates a new book', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books');

    await page.getByRole('link', { name: 'New book' }).click();
    await expect(page.getByRole('heading', { name: 'New book' })).toBeVisible();

    await page
      .getByLabel('Title', { exact: true })
      .fill('The Home and the World');
    await page
      .getByLabel('Description')
      .fill('A novel of love and nationalism.');
    await page
      .getByLabel('Reading language')
      .selectOption({ label: 'English (en)' });
    await page
      .getByLabel('Source language')
      .selectOption({ label: 'Bengali (bn)' });

    // Pick an author from the multi-select.
    await page.getByRole('checkbox', { name: 'Rabindranath Tagore' }).check();

    await page.getByRole('button', { name: 'Create book' }).click();

    // Redirects to the new book's detail page.
    await expect(
      page.getByRole('heading', { name: 'The Home and the World' }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/books\/book-/);
  });

  test('edits an existing book', async ({ page, loginAs }) => {
    await loginAs('EDITOR');
    await page.goto('/books/book-gitanjali');
    await expect(
      page.getByRole('heading', { name: 'Gitanjali' }),
    ).toBeVisible();

    // The detail exposes an Edit link pointing at the edit route.
    await expect(page.getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      /\/books\/book-gitanjali\/edit$/,
    );

    await page.goto('/books/book-gitanjali/edit');
    const title = page.getByLabel('Title', { exact: true });
    await expect(title).toHaveValue('Gitanjali'); // prefilled from the book
    await title.fill('Gitanjali (Revised)');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(
      page.getByRole('heading', { name: 'Gitanjali (Revised)' }),
    ).toBeVisible();
  });
});
