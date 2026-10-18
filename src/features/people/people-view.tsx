'use client';

import { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { groupsFromUser, hasMinimumRole } from '@/lib/auth/rbac';
import { PersonFormDialog } from './person-form-dialog';
import {
  useArchivePerson,
  usePeople,
  type PersonItem,
  type PersonKind,
} from './use-people';

const SINGULAR: Record<PersonKind, string> = {
  authors: 'author',
  translators: 'translator',
};

export function PeopleView({ kind }: { kind: PersonKind }) {
  const auth = useAuth();
  const canEdit = hasMinimumRole(groupsFromUser(auth.user), 'EDITOR');
  const singular = SINGULAR[kind];

  const [q, setQ] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<PersonItem | 'new' | null>(null);

  const { data, isLoading, isError, error } = usePeople(kind, {
    q,
    isActive: showArchived ? undefined : true,
  });
  const archive = useArchivePerson(kind);

  const rows = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder={`Search ${singular}…`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived
        </label>
        {canEdit && (
          <Button className="ml-auto" onClick={() => setEditing('new')}>
            New {singular}
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">
          Failed to load {kind}
          {(error as { status?: number }).status
            ? ` (${(error as { status?: number }).status})`
            : ''}
          : {(error as { message?: string }).message ?? 'Unknown error'}
        </p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Slug</TH>
              <TH>Website</TH>
              <TH>Status</TH>
              {canEdit && <TH className="text-right">Actions</TH>}
            </TR>
          </THead>
          <tbody>
            {rows.map((item) => (
              <TR key={item.id}>
                <TD>
                  <span className="font-medium">{item.name}</span>
                  {item.sortName && (
                    <p className="text-xs text-neutral-500">{item.sortName}</p>
                  )}
                </TD>
                <TD className="font-mono text-neutral-500">{item.slug}</TD>
                <TD className="text-neutral-500">
                  {item.website ? (
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Link
                    </a>
                  ) : (
                    '—'
                  )}
                </TD>
                <TD>
                  <Badge active={item.isActive}>
                    {item.isActive ? 'Active' : 'Archived'}
                  </Badge>
                </TD>
                {canEdit && (
                  <TD className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditing(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={archive.isPending}
                        onClick={() =>
                          archive.mutate({
                            id: item.id,
                            restore: !item.isActive,
                          })
                        }
                      >
                        {item.isActive ? 'Archive' : 'Restore'}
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
                  colSpan={canEdit ? 5 : 4}
                >
                  No {kind} yet.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {editing !== null && (
        <PersonFormDialog
          kind={kind}
          singular={singular}
          editing={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
