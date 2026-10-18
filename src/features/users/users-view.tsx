'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { USER_STATUSES, useUsers, type UserStatus } from './use-users';
import { UserStatusBadge } from './user-status-badge';
import { UserDetailDialog } from './user-detail-dialog';

const selectClass =
  'h-9 rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

export function UsersView() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading, isError } = useUsers({
    q,
    status: status || undefined,
  });

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Users</h1>
        <p className="text-sm text-neutral-500">
          Reader accounts and moderation.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search email or name…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <select
          className={selectClass}
          value={status}
          onChange={(e) => setStatus(e.target.value as UserStatus | '')}
        >
          <option value="">All statuses</option>
          {USER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Failed to load users.</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Email</TH>
              <TH>Name</TH>
              <TH>Status</TH>
              <TH>Verified</TH>
              <TH>Last seen</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <tbody>
            {rows.map((u) => (
              <TR key={u.id}>
                <TD className="font-medium">{u.email ?? '—'}</TD>
                <TD className="text-neutral-600">{u.displayName ?? '—'}</TD>
                <TD>
                  <UserStatusBadge status={u.status} />
                </TD>
                <TD className="text-neutral-500">
                  {u.emailVerified ? 'Yes' : 'No'}
                </TD>
                <TD className="text-neutral-500">
                  {u.lastSeenAt
                    ? new Date(u.lastSeenAt).toLocaleDateString()
                    : '—'}
                </TD>
                <TD className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpen(u.id)}
                  >
                    View
                  </Button>
                </TD>
              </TR>
            ))}
            {rows.length === 0 && (
              <TR>
                <TD className="py-8 text-center text-neutral-500" colSpan={6}>
                  No users match these filters.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {open && <UserDetailDialog userId={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
