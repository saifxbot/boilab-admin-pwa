'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ApiError } from '@/lib/api/client';
import { useUploadFile } from '@/features/uploads/use-upload';
import { useCreateVersion } from './use-versions';

export function VersionUploadDialog({
  bookId,
  onClose,
}: {
  bookId: string;
  onClose: () => void;
}) {
  const upload = useUploadFile();
  const createVersion = useCreateVersion(bookId);

  const [file, setFile] = useState<File | null>(null);
  const [versionLabel, setVersionLabel] = useState('');
  const [changelog, setChangelog] = useState('');
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'creating'>('idle');
  const [error, setError] = useState<string | null>(null);

  const pending = phase !== 'idle';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError('Choose an EPUB file.');
      return;
    }
    if (!versionLabel.trim()) {
      setError('A version label is required.');
      return;
    }
    try {
      setPhase('uploading');
      const { uploadId } = await upload.mutateAsync({ file, type: 'EPUB' });
      setPhase('creating');
      await createVersion.mutateAsync({
        versionLabel: versionLabel.trim(),
        changelog: changelog.trim() || undefined,
        sourceUploadId: uploadId,
      });
      onClose();
    } catch (err) {
      setPhase('idle');
      setError((err as ApiError).message ?? 'Upload failed.');
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload new version</DialogTitle>
          <DialogDescription>
            Upload an EPUB file and label this version.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="epub">EPUB file</Label>
            <input
              id="epub"
              type="file"
              accept=".epub,application/epub+zip"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-neutral-600 file:mr-3 file:rounded-md file:border file:border-neutral-300 file:bg-white file:px-3 file:py-1.5 file:text-sm hover:file:bg-neutral-50"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="versionLabel">Version label</Label>
            <Input
              id="versionLabel"
              placeholder="v1.0"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="changelog">Changelog</Label>
            <textarea
              id="changelog"
              rows={3}
              value={changelog}
              onChange={(e) => setChangelog(e.target.value)}
              className="flex w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {phase === 'uploading'
                ? 'Uploading…'
                : phase === 'creating'
                  ? 'Creating version…'
                  : 'Upload'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
