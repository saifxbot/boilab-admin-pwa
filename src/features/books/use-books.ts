'use client';

import { useQuery } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type BookList = components['schemas']['BookListResponseDto'];
export type BookSummary = components['schemas']['BookSummaryDto'];
export type BookDetail = components['schemas']['BookDetailDto'];

export const BOOK_STATUSES = [
  'DRAFT',
  'IN_REVIEW',
  'CHANGES_REQUESTED',
  'APPROVED',
  'PUBLISHED',
  'UNPUBLISHED',
  'ARCHIVED',
] as const;
export type BookStatus = (typeof BOOK_STATUSES)[number];

export const BOOK_SORTS = ['newest', 'title', 'updated'] as const;
export type BookSort = (typeof BOOK_SORTS)[number];

export interface BookFilters {
  q?: string;
  status?: BookStatus;
  genreId?: string;
  sort?: BookSort;
  page?: number;
}

const KEY = ['admin', 'books'] as const;

export function useBooks(filters: BookFilters) {
  return useQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: async (): Promise<BookList> => {
      const res = await client.GET('/api/v1/admin/books', {
        params: {
          query: {
            page: filters.page || undefined,
            status: filters.status || undefined,
            q: filters.q || undefined,
            genreId: filters.genreId || undefined,
            sort: filters.sort || undefined,
          } as never,
        },
      });
      return unwrap<BookList>(res);
    },
    placeholderData: (prev) => prev,
  });
}

export function useBook(bookId: string) {
  return useQuery({
    queryKey: [...KEY, 'detail', bookId],
    queryFn: async (): Promise<BookDetail> => {
      const res = await client.GET('/api/v1/admin/books/{bookId}', {
        params: { path: { bookId } },
      });
      return unwrap<BookDetail>(res);
    },
    enabled: !!bookId,
  });
}
