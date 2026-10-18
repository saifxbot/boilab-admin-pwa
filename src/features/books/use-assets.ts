'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type AttachAssetInput = components['schemas']['AttachAssetDto'];
export type AttachAssetResponse =
  components['schemas']['AttachAssetResponseDto'];
export type AssetRole = AttachAssetInput['role'];

export function useAttachAsset(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: AttachAssetInput,
    ): Promise<AttachAssetResponse> => {
      const res = await client.POST('/api/v1/admin/books/{bookId}/assets', {
        params: { path: { bookId } },
        body,
      });
      return unwrap<AttachAssetResponse>(res);
    },
    onSuccess: () => {
      // The cover shows in the list payload, so refresh it.
      void qc.invalidateQueries({ queryKey: ['admin', 'books', 'list'] });
    },
  });
}
