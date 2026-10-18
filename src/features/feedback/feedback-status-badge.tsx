import { cn } from '@/lib/utils';

const STYLES: Record<string, string> = {
  SUBMITTED: 'bg-amber-100 text-amber-800',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800',
  ACCEPTED: 'bg-blue-100 text-blue-800',
  FIXED: 'bg-green-100 text-green-800',
  RESOLVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-700',
  WITHDRAWN: 'bg-neutral-200 text-neutral-600',
};

export function FeedbackStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        STYLES[status] ?? 'bg-neutral-100 text-neutral-600',
      )}
    >
      {status.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
}
