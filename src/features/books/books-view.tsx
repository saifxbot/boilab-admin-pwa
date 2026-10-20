'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from 'react-oidc-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import {
  BOOK_SORTS,
  BOOK_STATUSES,
  useArchiveBookById,
  useBooks,
  type BookSort,
  type BookStatus,
  type BookSummary,
} from './use-books';
import { BookStatusBadge } from './book-status-badge';

const selectClass =
  'h-9 rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

// The admin list summary carries `status`, but the generated type is the
// catalog BookSummaryDto (a backend DTO name collision) which omits it.
const statusOf = (book: BookSummary) =>
  (book as { status?: string }).status ?? '';

export function BooksView() {
  const auth = useAuth();
  const groups = groupsFromUser(auth.user);
  const canEdit = hasMinimumRole(groups, 'EDITOR');
  const isAdmin = hasMinimumRole(groups, 'ADMIN');
  const archive = useArchiveBookById();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<BookStatus | ''>('');
  const [sort, setSort] = useState<BookSort>('newest');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useBooks({
    q,
    status: status || undefined,
    sort,
    page,
  });

  const rows = data?.data ?? [];
  const pageInfo = data?.page;

  const resetToFirstPage = () => setPage(1);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Books</h1>
          <p className="text-sm text-neutral-500">
            Browse and manage the catalog. Select a book to view its details.
          </p>
        </div>
        {canEdit && (
          <Button asChild>
            <Link href="/books/new">New book</Link>
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search title or author…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            resetToFirstPage();
          }}
          className="max-w-xs"
        />
        <select
          className={selectClass}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as BookStatus | '');
            resetToFirstPage();
          }}
        >
          <option value="">All statuses</option>
          {BOOK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as BookSort);
            resetToFirstPage();
          }}
        >
          {BOOK_SORTS.map((s) => (
            <option key={s} value={s}>
              Sort: {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">
          Failed to load books
          {(error as { status?: number }).status
            ? ` (${(error as { status?: number }).status})`
            : ''}
          : {(error as { message?: string }).message ?? 'Unknown error'}
        </p>
      ) : (
        <>
          <Table>
            <THead>
              <TR>
                <TH>Cover</TH>
                <TH>Title</TH>
                <TH>Authors</TH>
                <TH>Status</TH>
                <TH className="text-right">Published</TH>
                {isAdmin && <TH className="text-right">Actions</TH>}
              </TR>
            </THead>
            <tbody>
              {rows.map((book) => (
                <TR key={book.id}>
                  <TD>
                    {book.coverUrl ? (
                      <Image
                        src={book.coverUrl}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 48px, 32px"
                        className="h-12 w-8 rounded object-cover"
                        style={{ width: 48, height: 32 }}
                      />
                    ) : (
                      <div className="h-12 w-8 rounded bg-neutral-100" />
                    )}
                  </TD>
                  <TD>
                    <Link
                      href={`/books/${book.id}`}
                      className="font-medium text-neutral-900 hover:underline"
                    >
                      {book.title}
                    </Link>
                    {book.subtitle && (
                      <p className="text-xs text-neutral-500">
                        {book.subtitle}
                      </p>
                    )}
                  </TD>
                  <TD className="text-neutral-600">
                    {(book.authors ?? []).map((a) => a.name).join(', ') || '—'}
                  </TD>
                  <TD>
                    {statusOf(book) ? (
                      <BookStatusBadge status={statusOf(book)} />
                    ) : (
                      '—'
                    )}
                  </TD>
                  <TD className="text-right text-neutral-500">
                    {book.publishedAt
                      ? new Date(book.publishedAt).toLocaleDateString()
                      : '—'}
                  </TD>
                  {isAdmin && (
                    <TD className="text-right">
                      {statusOf(book) !== 'ARCHIVED' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={archive.isPending}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Archive “${book.title}”? It will be removed from the active catalog.`,
                              )
                            ) {
                              void archive.archive(
                                book.id,
                                'Archived from list',
                              );
                            }
                          }}
                        >
                          Archive
                        </Button>
                      ) : (
                        <span className="text-xs text-neutral-400">
                          archived
                        </span>
                      )}
                    </TD>
                  )}
                </TR>
              ))}
              {rows.length === 0 && (
                <TR>
                  <TD className="py-8 text-center text-neutral-500" colSpan={4}>
                    No books match these filters.
                  </TD>
                </TR>
              )}
            </tbody>
          </Table>

          {pageInfo && (
            <div className="flex items-center justify-between text-sm text-neutral-500">
              <span>
                Page {pageInfo.number} · {pageInfo.total} total
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pageInfo.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
