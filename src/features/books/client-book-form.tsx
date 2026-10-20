'use client';

import dynamic from 'next/dynamic';

const BookForm = dynamic(
  () => import('./book-form').then((mod) => mod.BookForm),
  {
    loading: () => <p className="text-sm text-neutral-500">Loading…</p>,
    ssr: false,
  },
);

export { BookForm };
