'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Table, TD, TH, THead, TR } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ApiError } from '@/lib/api/client';
import {
  useTriggerValidation,
  useValidationRun,
  type VersionSummary,
} from './use-versions';

const RESULT_STYLES: Record<string, string> = {
  PASSED: 'text-green-700',
  OK: 'text-green-700',
  WARNING: 'text-amber-700',
  WARN: 'text-amber-700',
  FAILED: 'text-red-700',
  ERROR: 'text-red-700',
};

export function ValidationDialog({
  bookId,
  version,
  onClose,
}: {
  bookId: string;
  version: VersionSummary;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const trigger = useTriggerValidation(bookId);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = useValidationRun(bookId, jobId);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    trigger
      .mutateAsync(version.id)
      .then((r) => setJobId(r.jobId))
      .catch((e) => setError((e as ApiError).message ?? 'Failed to start.'));
  }, [trigger, version.id]);

  const done = !!run.data?.completedAt;
  useEffect(() => {
    if (done) {
      void qc.invalidateQueries({
        queryKey: ['admin', 'books', 'versions', bookId],
      });
    }
  }, [done, qc, bookId]);

  const statusText = error
    ? error
    : !jobId
      ? 'Starting validation…'
      : !done
        ? 'Validating…'
        : `Validation ${(run.data?.status ?? 'complete').toLowerCase()}`;

  const results = run.data?.results ?? [];

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Validate {version.versionLabel}</DialogTitle>
          <DialogDescription>
            Runs the asset-validation pipeline on this version.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p
            className={cn(
              'text-sm',
              error ? 'text-red-600' : 'text-neutral-600',
            )}
          >
            {statusText}
          </p>

          {results.length > 0 && (
            <Table>
              <THead>
                <TR>
                  <TH>Validator</TH>
                  <TH>Result</TH>
                  <TH>Message</TH>
                </TR>
              </THead>
              <tbody>
                {results.map((r, i) => (
                  <TR key={`${r.validator}-${i}`}>
                    <TD className="font-medium">{r.validator}</TD>
                    <TD
                      className={cn(
                        'font-medium',
                        RESULT_STYLES[r.status] ?? 'text-neutral-700',
                      )}
                    >
                      {r.status}
                      {r.severity ? ` · ${r.severity}` : ''}
                    </TD>
                    <TD className="text-neutral-600">{r.message ?? '—'}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              {done || error ? 'Done' : 'Run in background'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
