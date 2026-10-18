'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import type { ApiError } from '@/lib/api/client';
import {
  useArchiveBook,
  usePublishBook,
  useUnpublishBook,
  type BookDetail,
} from './use-books';
import { useVersions } from './use-versions';

const textareaClass =
  'flex w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

type ActiveDialog = 'publish' | 'unpublish' | 'archive' | null;

export function WorkflowActions({ book }: { book: BookDetail }) {
  const auth = useAuth();
  const isAdmin = hasMinimumRole(groupsFromUser(auth.user), 'ADMIN');
  const [dialog, setDialog] = useState<ActiveDialog>(null);

  if (!isAdmin) return null;

  const canPublish = book.status !== 'PUBLISHED' && book.status !== 'ARCHIVED';
  const canUnpublish = book.status === 'PUBLISHED';
  const canArchive = book.status !== 'ARCHIVED';

  return (
    <>
      <div className="flex items-center gap-2">
        {canPublish && (
          <Button size="sm" onClick={() => setDialog('publish')}>
            Publish
          </Button>
        )}
        {canUnpublish && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDialog('unpublish')}
          >
            Unpublish
          </Button>
        )}
        {canArchive && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDialog('archive')}
          >
            Archive
          </Button>
        )}
      </div>

      {dialog === 'publish' && (
        <PublishDialog book={book} onClose={() => setDialog(null)} />
      )}
      {dialog === 'unpublish' && (
        <UnpublishDialog bookId={book.id} onClose={() => setDialog(null)} />
      )}
      {dialog === 'archive' && (
        <ArchiveDialog bookId={book.id} onClose={() => setDialog(null)} />
      )}
    </>
  );
}

function UnpublishDialog({
  bookId,
  onClose,
}: {
  bookId: string;
  onClose: () => void;
}) {
  const unpublish = useUnpublishBook(bookId);
  return (
    <ReasonDialog
      title="Unpublish book"
      description="Readers will lose access. A reason is required."
      confirmLabel="Unpublish"
      reasonRequired
      onConfirm={(reason) => unpublish.unpublish(reason)}
      onClose={onClose}
    />
  );
}

function ArchiveDialog({
  bookId,
  onClose,
}: {
  bookId: string;
  onClose: () => void;
}) {
  const archive = useArchiveBook(bookId);
  return (
    <ReasonDialog
      title="Archive book"
      description="Archiving removes the book from the active catalog."
      confirmLabel="Archive"
      onConfirm={(reason) => archive.archive(reason || undefined)}
      onClose={onClose}
    />
  );
}

function PublishDialog({
  book,
  onClose,
}: {
  book: BookDetail;
  onClose: () => void;
}) {
  const { data } = useVersions(book.id);
  const publish = usePublishBook(book.id);
  const versions = data ?? [];
  const [versionId, setVersionId] = useState(book.currentVersionId ?? '');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await publish.publish(versionId || undefined);
      onClose();
    } catch (e) {
      setError((e as ApiError).message ?? 'Publish failed.');
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish {book.title}</DialogTitle>
          <DialogDescription>
            Choose the version to publish, or leave the default.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="publishVersion">Version</Label>
            <select
              id="publishVersion"
              className="h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
              value={versionId}
              onChange={(e) => setVersionId(e.target.value)}
            >
              <option value="">Default (current)</option>
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.versionLabel} · {v.validationState.toLowerCase()}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={publish.isPending}>
              {publish.isPending ? 'Publishing…' : 'Publish'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ReasonDialog({
  title,
  description,
  confirmLabel,
  reasonRequired,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  reasonRequired?: boolean;
  onConfirm: (reason: string) => Promise<unknown>;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (reasonRequired && !reason.trim()) {
      setError('A reason is required.');
      return;
    }
    setPending(true);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch (e) {
      setPending(false);
      setError((e as ApiError).message ?? 'Action failed.');
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reason">
              Reason{reasonRequired ? '' : ' (optional)'}
            </Label>
            <textarea
              id="reason"
              rows={3}
              className={textareaClass}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={pending}>
              {pending ? 'Working…' : confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
