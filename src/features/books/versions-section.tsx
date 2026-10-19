'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import type { ApiError } from '@/lib/api/client';
import { useVersions, type VersionSummary } from './use-versions';
import { useAttachAsset } from './use-assets';
import { VersionStatusBadge, ValidationStateBadge } from './version-status';
import { VersionUploadDialog } from './version-upload-dialog';
import { ValidationDialog } from './validation-dialog';

export function VersionsSection({ bookId }: { bookId: string }) {
  const auth = useAuth();
  const canEdit = hasMinimumRole(groupsFromUser(auth.user), 'EDITOR');
  const { data, isLoading, isError } = useVersions(bookId);
  const attach = useAttachAsset(bookId);
  const [uploading, setUploading] = useState(false);
  const [validating, setValidating] = useState<VersionSummary | null>(null);
  const [attachNote, setAttachNote] = useState<{
    id: string;
    ok: boolean;
    text: string;
  } | null>(null);

  const versions = data ?? [];

  const attachEpub = (v: VersionSummary) => {
    if (!v.sourceUploadId) return;
    setAttachNote(null);
    attach
      .mutateAsync({ uploadId: v.sourceUploadId, role: 'EPUB' })
      .then(() =>
        setAttachNote({ id: v.id, ok: true, text: 'Attached for reading.' }),
      )
      .catch((e) =>
        setAttachNote({
          id: v.id,
          ok: false,
          text: (e as ApiError).message ?? 'Attach failed.',
        }),
      );
  };

  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-neutral-700">Versions</h2>
        {canEdit && (
          <Button size="sm" onClick={() => setUploading(true)}>
            Upload new version
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading versions…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Failed to load versions.</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Label</TH>
              <TH>Status</TH>
              <TH>Validation</TH>
              <TH>Format</TH>
              <TH>Created</TH>
              {canEdit && <TH className="text-right">Actions</TH>}
            </TR>
          </THead>
          <tbody>
            {versions.map((v) => (
              <TR key={v.id}>
                <TD className="font-medium">{v.versionLabel}</TD>
                <TD>
                  <VersionStatusBadge status={v.status} />
                </TD>
                <TD>
                  <ValidationStateBadge state={v.validationState} />
                </TD>
                <TD className="text-neutral-500">{v.format}</TD>
                <TD className="text-neutral-500">
                  {new Date(v.createdAt).toLocaleDateString()}
                </TD>
                {canEdit && (
                  <TD className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setValidating(v)}
                      >
                        Validate
                      </Button>
                      {v.sourceUploadId && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={attach.isPending}
                          onClick={() => attachEpub(v)}
                          title="Make this version's EPUB the readable asset (requires a clean, validated upload)"
                        >
                          Attach EPUB
                        </Button>
                      )}
                    </div>
                    {attachNote?.id === v.id && (
                      <p
                        className={`mt-1 text-xs ${attachNote.ok ? 'text-green-700' : 'text-red-600'}`}
                      >
                        {attachNote.text}
                      </p>
                    )}
                  </TD>
                )}
              </TR>
            ))}
            {versions.length === 0 && (
              <TR>
                <TD
                  className="py-8 text-center text-neutral-500"
                  colSpan={canEdit ? 6 : 5}
                >
                  No versions yet. Upload an EPUB to get started.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {uploading && (
        <VersionUploadDialog
          bookId={bookId}
          onClose={() => setUploading(false)}
        />
      )}

      {validating && (
        <ValidationDialog
          bookId={bookId}
          version={validating}
          onClose={() => setValidating(null)}
        />
      )}
    </Card>
  );
}
