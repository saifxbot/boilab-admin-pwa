'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type VersionSummary = components['schemas']['VersionSummaryDto'];
export type VersionDetail = components['schemas']['VersionDetailDto'];
export type CreateVersionInput = components['schemas']['CreateVersionDto'];
export type CreateVersionResponse =
  components['schemas']['CreateVersionResponseDto'];

const key = (bookId: string) => ['admin', 'books', 'versions', bookId] as const;

export function useVersions(bookId: string) {
  return useQuery({
    queryKey: key(bookId),
    queryFn: async (): Promise<VersionSummary[]> => {
      const res = await client.GET('/api/v1/admin/books/{bookId}/versions', {
        params: { path: { bookId } },
      });
      return unwrap<VersionSummary[]>(res);
    },
    enabled: !!bookId,
  });
}

export function useCreateVersion(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: CreateVersionInput,
    ): Promise<CreateVersionResponse> => {
      const res = await client.POST('/api/v1/admin/books/{bookId}/versions', {
        params: { path: { bookId } },
        body,
      });
      return unwrap<CreateVersionResponse>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(bookId) }),
  });
}
