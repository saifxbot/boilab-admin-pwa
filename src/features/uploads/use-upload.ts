'use client';

import { useMutation } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type UploadType = components['schemas']['CreateUploadDto']['type'];
type CreateUploadResponse = components['schemas']['CreateUploadResponseDto'];

export interface UploadResult {
  uploadId: string;
}

/** Hex SHA-256 of the file — the backend requires it to attach an asset. */
async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    await file.arrayBuffer(),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Performs the three-step upload the backend expects:
 *   1. POST /admin/uploads         → presigned URL + uploadId
 *   2. PUT  <presigned url>        → the file bytes go straight to storage
 *   3. POST /admin/uploads/:id/complete → finalize (with the storage ETag)
 *
 * Returns the uploadId, which callers attach to a version or a book asset.
 */
export function useUploadFile() {
  return useMutation({
    mutationFn: async (vars: {
      file: File;
      type: UploadType;
    }): Promise<UploadResult> => {
      const { file, type } = vars;
      const checksumSha256 = await sha256Hex(file);

      const created = await client.POST('/api/v1/admin/uploads', {
        body: {
          type,
          fileName: file.name,
          contentType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          checksumSha256,
        },
      });
      const { uploadId, url } = unwrap<CreateUploadResponse>(created);

      const put = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (!put.ok) {
        throw {
          status: put.status,
          code: 'UPLOAD_FAILED',
          message: `Storage upload failed (${put.status})`,
        };
      }
      const etag = put.headers.get('etag')?.replaceAll('"', '') || undefined;

      await client.POST('/api/v1/admin/uploads/{uploadId}/complete', {
        params: { path: { uploadId } },
        body: { checksumSha256, ...(etag ? { etag } : {}) },
      });

      return { uploadId };
    },
  });
}
