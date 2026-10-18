'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type PreviewSettings = components['schemas']['PreviewSettingsDto'];
export type UpdatePreviewSettingsInput =
  components['schemas']['UpdatePreviewSettingsDto'];
export type PreviewResponse = components['schemas']['PreviewResponseDto'];
export type PreviewMode = UpdatePreviewSettingsInput['mode'];

const key = (bookId: string) =>
  ['admin', 'books', 'preview-settings', bookId] as const;

export function usePreviewSettings(bookId: string) {
  return useQuery({
    queryKey: key(bookId),
    enabled: !!bookId,
    queryFn: async (): Promise<PreviewSettings> => {
      const res = await client.GET(
        '/api/v1/admin/books/{bookId}/preview-settings',
        { params: { path: { bookId } } },
      );
      return unwrap<PreviewSettings>(res);
    },
  });
}

export function useUpdatePreviewSettings(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: UpdatePreviewSettingsInput,
    ): Promise<PreviewSettings> => {
      const res = await client.PUT(
        '/api/v1/admin/books/{bookId}/preview-settings',
        { params: { path: { bookId } }, body },
      );
      return unwrap<PreviewSettings>(res);
    },
    onSuccess: (data) => qc.setQueryData(key(bookId), data),
  });
}

export function useFetchPreviewLink(bookId: string) {
  return useMutation({
    mutationFn: async (): Promise<PreviewResponse> => {
      const res = await client.GET('/api/v1/admin/books/{bookId}/preview', {
        params: { path: { bookId } },
      });
      return unwrap<PreviewResponse>(res);
    },
  });
}
