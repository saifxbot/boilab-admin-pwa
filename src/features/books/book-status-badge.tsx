import { cn } from '@/lib/utils';

const STYLES: Record<string, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-600',
  IN_REVIEW: 'bg-amber-100 text-amber-800',
  CHANGES_REQUESTED: 'bg-orange-100 text-orange-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  PUBLISHED: 'bg-green-100 text-green-800',
  UNPUBLISHED: 'bg-neutral-200 text-neutral-700',
  ARCHIVED: 'bg-red-100 text-red-700',
};

const LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  IN_REVIEW: 'In review',
  CHANGES_REQUESTED: 'Changes requested',
  APPROVED: 'Approved',
  PUBLISHED: 'Published',
  UNPUBLISHED: 'Unpublished',
  ARCHIVED: 'Archived',
};

export function BookStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        STYLES[status] ?? 'bg-neutral-100 text-neutral-600',
      )}
    >
      {LABELS[status] ?? status}
    </span>
  );
}
