'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type VersionSummary = components['schemas']['VersionSummaryDto'];
export type VersionDetail = components['schemas']['VersionDetailDto'];
export type CreateVersionInput = components['schemas']['CreateVersionDto'];
export type CreateVersionResponse =
  components['schemas']['CreateVersionResponseDto'];
export type ValidationRunResponse =
  components['schemas']['ValidationRunResponseDto'];
export type ValidationRunDetail =
  components['schemas']['ValidationRunDetailDto'];
export type ValidationResult = components['schemas']['ValidationResultDto'];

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

export function useTriggerValidation(bookId: string) {
  return useMutation({
    mutationFn: async (versionId: string): Promise<ValidationRunResponse> => {
      const res = await client.POST(
        '/api/v1/admin/books/{bookId}/validation-runs',
        { params: { path: { bookId } }, body: { versionId } },
      );
      return unwrap<ValidationRunResponse>(res);
    },
  });
}

/**
 * Polls a validation job until it finishes (`completedAt` is set), then stops.
 * Pass `jobId: null` to keep the query idle until a run has been triggered.
 */
export function useValidationRun(bookId: string, jobId: string | null) {
  return useQuery({
    queryKey: ['admin', 'books', 'validation-run', bookId, jobId],
    enabled: !!jobId,
    refetchInterval: (query) => (query.state.data?.completedAt ? false : 1500),
    queryFn: async (): Promise<ValidationRunDetail> => {
      const res = await client.GET(
        '/api/v1/admin/books/{bookId}/validation-runs/{jobId}',
        { params: { path: { bookId, jobId: jobId as string } } },
      );
      return unwrap<ValidationRunDetail>(res);
    },
  });
}
