'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import { useHomeSections, type HomeSectionSummary } from './use-home';
import { HomeSectionFormDialog } from './home-section-form-dialog';
import { HomeSectionBooksDialog } from './home-section-books-dialog';

export function HomeView() {
  const auth = useAuth();
  const canEdit = hasMinimumRole(groupsFromUser(auth.user), 'EDITOR');
  const { data, isLoading, isError } = useHomeSections();

  const [editing, setEditing] = useState<HomeSectionSummary | 'new' | null>(
    null,
  );
  const [managingBooks, setManagingBooks] = useState<string | null>(null);

  const rows = [...(data?.data ?? [])].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Home sections</h1>
          <p className="text-sm text-neutral-500">
            Merchandising sections shown on the reader home screen.
          </p>
        </div>
        {canEdit && (
          <Button onClick={() => setEditing('new')}>New section</Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Failed to load home sections.</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Order</TH>
              <TH>Title</TH>
              <TH>Key</TH>
              <TH>Type</TH>
              <TH>Visibility</TH>
              <TH>Status</TH>
              {canEdit && <TH className="text-right">Actions</TH>}
            </TR>
          </THead>
          <tbody>
            {rows.map((s) => (
              <TR key={s.id}>
                <TD>{s.displayOrder}</TD>
                <TD className="font-medium">{s.title}</TD>
                <TD className="font-mono text-neutral-500">{s.key}</TD>
                <TD className="text-neutral-500">{s.type}</TD>
                <TD className="text-neutral-500">{s.visibility}</TD>
                <TD>
                  <Badge active={s.status === 'ACTIVE'}>
                    {s.status === 'ACTIVE' ? 'Active' : s.status.toLowerCase()}
                  </Badge>
                </TD>
                {canEdit && (
                  <TD className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setManagingBooks(s.id)}
                      >
                        Books
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditing(s)}
                      >
                        Edit
                      </Button>
                    </div>
                  </TD>
                )}
              </TR>
            ))}
            {rows.length === 0 && (
              <TR>
                <TD
                  className="py-8 text-center text-neutral-500"
                  colSpan={canEdit ? 7 : 6}
                >
                  No home sections yet.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {editing !== null && (
        <HomeSectionFormDialog
          editing={editing}
          onClose={() => setEditing(null)}
        />
      )}
      {managingBooks && (
        <HomeSectionBooksDialog
          sectionId={managingBooks}
          onClose={() => setManagingBooks(null)}
        />
      )}
    </div>
  );
}
