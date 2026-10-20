'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useBook } from './use-books';
import { BookForm } from './client-book-form';

export function BookEditView({ bookId }: { bookId: string }) {
  const { data, isLoading, isError, error } = useBook(bookId);

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (isError || !data)
    return (
      <div className="space-y-4">
        <Link
          href="/books"
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to books
        </Link>
        <p className="text-sm text-red-600">
          Failed to load book
          {(error as { status?: number })?.status
            ? ` (${(error as { status?: number }).status})`
            : ''}
          : {(error as { message?: string })?.message ?? 'Not found'}
        </p>
      </div>
    );

  return <BookForm book={data} />;
}
