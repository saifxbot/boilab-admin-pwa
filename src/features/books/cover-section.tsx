'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import type { ApiError } from '@/lib/api/client';
import { useUploadFile } from '@/features/uploads/use-upload';
import { useAttachAsset } from './use-assets';

export function CoverSection({ bookId }: { bookId: string }) {
  const auth = useAuth();
  const canEdit = hasMinimumRole(groupsFromUser(auth.user), 'EDITOR');

  const upload = useUploadFile();
  const attach = useAttachAsset(bookId);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (!canEdit) return null;

  const onPick = (f: File | null) => {
    setFile(f);
    setError(null);
    setPhase('idle');
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return f ? URL.createObjectURL(f) : null;
    });
  };

  const submit = async () => {
    if (!file) {
      setError('Choose an image first.');
      return;
    }
    setError(null);
    setPhase('working');
    try {
      const { uploadId } = await upload.mutateAsync({ file, type: 'COVER' });
      await attach.mutateAsync({ uploadId, role: 'COVER' });
      setPhase('done');
    } catch (e) {
      setPhase('idle');
      setError((e as ApiError).message ?? 'Upload failed.');
    }
  };

  return (
    <Card className="space-y-4 p-6">
      <h2 className="text-sm font-medium text-neutral-700">Cover</h2>
      <div className="flex items-start gap-4">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Selected cover preview"
            className="h-28 w-20 rounded border border-neutral-200 object-cover"
          />
        ) : (
          <div className="flex h-28 w-20 items-center justify-center rounded border border-dashed border-neutral-300 text-xs text-neutral-400">
            No image
          </div>
        )}
        <div className="space-y-3">
          <input
            type="file"
            accept="image/*"
            aria-label="Cover image"
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
            className="block text-sm text-neutral-600 file:mr-3 file:rounded-md file:border file:border-neutral-300 file:bg-white file:px-3 file:py-1.5 file:text-sm hover:file:bg-neutral-50"
          />
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={submit} disabled={phase === 'working'}>
              {phase === 'working' ? 'Uploading…' : 'Upload cover'}
            </Button>
            {phase === 'done' && (
              <span className="text-sm text-green-700">Cover updated.</span>
            )}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </Card>
  );
}
