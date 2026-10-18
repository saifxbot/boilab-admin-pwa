import { cn } from '@/lib/utils';

const STYLES: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  SUSPENDED: 'bg-amber-100 text-amber-800',
  DISABLED: 'bg-neutral-200 text-neutral-700',
  DELETED: 'bg-red-100 text-red-700',
};

export function UserStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        STYLES[status] ?? 'bg-neutral-100 text-neutral-600',
      )}
    >
      {status.toLowerCase()}
    </span>
  );
}
