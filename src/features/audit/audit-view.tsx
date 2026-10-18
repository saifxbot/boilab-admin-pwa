'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { ACTOR_TYPES, useAuditLogs, type ActorType } from './use-audit';
import { AuditDetailDialog } from './audit-detail-dialog';

const selectClass =
  'h-9 rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

export function AuditView() {
  const [actorType, setActorType] = useState<ActorType | ''>('');
  const [action, setAction] = useState('');
  const [resourceType, setResourceType] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading, isError } = useAuditLogs({
    actorType: actorType || undefined,
    action,
    resourceType,
  });

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Audit logs</h1>
        <p className="text-sm text-neutral-500">
          An append-only record of administrative actions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          className={selectClass}
          value={actorType}
          onChange={(e) => setActorType(e.target.value as ActorType | '')}
        >
          <option value="">All actors</option>
          {ACTOR_TYPES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <Input
          placeholder="Action…"
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="max-w-40"
        />
        <Input
          placeholder="Resource type…"
          value={resourceType}
          onChange={(e) => setResourceType(e.target.value)}
          className="max-w-40"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Failed to load audit logs.</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>When</TH>
              <TH>Actor</TH>
              <TH>Action</TH>
              <TH>Resource</TH>
              <TH>Outcome</TH>
              <TH className="text-right">Details</TH>
            </TR>
          </THead>
          <tbody>
            {rows.map((a) => (
              <TR key={a.id}>
                <TD className="text-neutral-500">
                  {new Date(a.createdAt).toLocaleString()}
                </TD>
                <TD className="text-neutral-600">{a.actorType}</TD>
                <TD className="font-mono text-xs">{a.action}</TD>
                <TD className="text-neutral-500">
                  {a.resourceType}
                  {a.resourceId ? ` · ${a.resourceId}` : ''}
                </TD>
                <TD>
                  <Badge active={a.outcome === 'SUCCESS'}>
                    {a.outcome.toLowerCase()}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpen(a.id)}
                  >
                    View
                  </Button>
                </TD>
              </TR>
            ))}
            {rows.length === 0 && (
              <TR>
                <TD className="py-8 text-center text-neutral-500" colSpan={6}>
                  No audit entries match these filters.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {open && (
        <AuditDetailDialog auditId={open} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
