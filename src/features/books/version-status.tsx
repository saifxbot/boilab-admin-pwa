import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-600',
  ACTIVE: 'bg-blue-100 text-blue-800',
  PUBLISHED: 'bg-green-100 text-green-800',
  SUPERSEDED: 'bg-neutral-200 text-neutral-700',
};

const VALIDATION_STYLES: Record<string, string> = {
  NONE: 'bg-neutral-100 text-neutral-500',
  PENDING: 'bg-amber-100 text-amber-800',
  RUNNING: 'bg-amber-100 text-amber-800',
  VALIDATING: 'bg-amber-100 text-amber-800',
  PASSED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-700',
};

function Pill({
  styles,
  value,
}: {
  styles: Record<string, string>;
  value: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        styles[value] ?? 'bg-neutral-100 text-neutral-600',
      )}
    >
      {value.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
}

export function VersionStatusBadge({ status }: { status: string }) {
  return <Pill styles={STATUS_STYLES} value={status} />;
}

export function ValidationStateBadge({ state }: { state: string }) {
  return <Pill styles={VALIDATION_STYLES} value={state} />;
}
