'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type BookList = components['schemas']['BookListResponseDto'];
export type BookSummary = components['schemas']['BookSummaryDto'];
export type BookDetail = components['schemas']['BookDetailDto'];
export type CreateBookInput = components['schemas']['CreateBookDto'];
export type UpdateBookInput = components['schemas']['UpdateBookDto'];
export type CreateBookResponse = components['schemas']['CreateBookResponseDto'];
export type WorkflowResponse = components['schemas']['WorkflowResponseDto'];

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

export function useCreateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateBookInput): Promise<CreateBookResponse> => {
      const res = await client.POST('/api/v1/admin/books', { body });
      return unwrap<CreateBookResponse>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [...KEY, 'list'] }),
  });
}

export function useUpdateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      bookId: string;
      revision: number;
      body: UpdateBookInput;
    }): Promise<BookDetail> => {
      const res = await client.PATCH('/api/v1/admin/books/{bookId}', {
        params: { path: { bookId: vars.bookId } },
        body: vars.body,
        headers: { 'If-Match': `"${vars.revision}"` },
      });
      return unwrap<BookDetail>(res);
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.invalidateQueries({
        queryKey: [...KEY, 'detail', vars.bookId],
      });
    },
  });
}

type WorkflowAction = 'publish' | 'unpublish' | 'archive';

function useWorkflowMutation(bookId: string, action: WorkflowAction) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: Record<string, unknown>,
    ): Promise<WorkflowResponse> => {
      const res = await client.POST(
        `/api/v1/admin/books/{bookId}/${action}` as '/api/v1/admin/books/{bookId}/publish',
        { params: { path: { bookId } }, body: body as never },
      );
      return unwrap<WorkflowResponse>(res);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.invalidateQueries({ queryKey: [...KEY, 'detail', bookId] });
      void qc.invalidateQueries({
        queryKey: ['admin', 'books', 'versions', bookId],
      });
    },
  });
}

export function usePublishBook(bookId: string) {
  const m = useWorkflowMutation(bookId, 'publish');
  return {
    ...m,
    publish: (versionId?: string) =>
      m.mutateAsync(versionId ? { versionId } : {}),
  };
}

export function useUnpublishBook(bookId: string) {
  const m = useWorkflowMutation(bookId, 'unpublish');
  return { ...m, unpublish: (reason: string) => m.mutateAsync({ reason }) };
}

export function useArchiveBook(bookId: string) {
  const m = useWorkflowMutation(bookId, 'archive');
  return {
    ...m,
    archive: (reason?: string) => m.mutateAsync(reason ? { reason } : {}),
  };
}

/** Archive any book by id — for list rows, where the book isn't fixed. */
export function useArchiveBookById() {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (vars: {
      bookId: string;
      reason?: string;
    }): Promise<WorkflowResponse> => {
      const res = await client.POST('/api/v1/admin/books/{bookId}/archive', {
        params: { path: { bookId: vars.bookId } },
        body: vars.reason ? { reason: vars.reason } : {},
      });
      return unwrap<WorkflowResponse>(res);
    },
    onSuccess: (_d, vars) => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.invalidateQueries({ queryKey: [...KEY, 'detail', vars.bookId] });
    },
  });
  return {
    ...mutation,
    archive: (bookId: string, reason?: string) =>
      mutation.mutateAsync({ bookId, reason }),
  };
}
