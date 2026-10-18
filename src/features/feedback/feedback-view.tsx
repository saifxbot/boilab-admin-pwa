'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import {
  FEEDBACK_STATUSES,
  useFeedback,
  useFeedbackCategories,
  type FeedbackStatus,
} from './use-feedback';
import { FeedbackStatusBadge } from './feedback-status-badge';
import { FeedbackDetailDialog } from './feedback-detail-dialog';

const selectClass =
  'h-9 rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

export function FeedbackView() {
  const [status, setStatus] = useState<FeedbackStatus | ''>('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading, isError } = useFeedback({
    status: status || undefined,
    sort,
  });
  const categories = useFeedbackCategories();

  const categoryLabel = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories.data?.data ?? []) map.set(c.code, c.label);
    return (id: string) => map.get(id) ?? id;
  }, [categories.data]);

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Feedback</h1>
        <p className="text-sm text-neutral-500">
          Reader-reported issues awaiting moderation.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          className={selectClass}
          value={status}
          onChange={(e) => setStatus(e.target.value as FeedbackStatus | '')}
        >
          <option value="">All statuses</option>
          {FEEDBACK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Failed to load feedback.</p>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Submitted</TH>
              <TH>Category</TH>
              <TH>Comment</TH>
              <TH>Status</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <tbody>
            {rows.map((f) => (
              <TR key={f.id}>
                <TD className="text-neutral-500">
                  {new Date(f.submittedAt).toLocaleDateString()}
                </TD>
                <TD>{categoryLabel(f.categoryId)}</TD>
                <TD className="max-w-xs truncate text-neutral-600">
                  {f.comment ?? f.selectedText}
                </TD>
                <TD>
                  <FeedbackStatusBadge status={f.status} />
                </TD>
                <TD className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpen(f.id)}
                  >
                    Review
                  </Button>
                </TD>
              </TR>
            ))}
            {rows.length === 0 && (
              <TR>
                <TD className="py-8 text-center text-neutral-500" colSpan={5}>
                  No feedback matches these filters.
                </TD>
              </TR>
            )}
          </tbody>
        </Table>
      )}

      {open && (
        <FeedbackDetailDialog
          feedbackId={open}
          categoryLabel={categoryLabel}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
