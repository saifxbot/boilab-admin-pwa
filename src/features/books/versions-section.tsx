'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import { useVersions } from './use-versions';
import { VersionStatusBadge, ValidationStateBadge } from './version-status';
import { VersionUploadDialog } from './version-upload-dialog';

export function VersionsSection({ bookId }: { bookId: string }) {
  const auth = useAuth();
  const canEdit = hasMinimumRole(groupsFromUser(auth.user), 'EDITOR');
  const { data, isLoading, isError } = useVersions(bookId);
  const [uploading, setUploading] = useState(false);

  const versions = data ?? [];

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
              <TH className="text-right">Created</TH>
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
                <TD className="text-right text-neutral-500">
                  {new Date(v.createdAt).toLocaleDateString()}
                </TD>
              </TR>
            ))}
            {versions.length === 0 && (
              <TR>
                <TD className="py-8 text-center text-neutral-500" colSpan={5}>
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
    </Card>
  );
}
