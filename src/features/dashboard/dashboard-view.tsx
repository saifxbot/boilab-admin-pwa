'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDashboard } from './use-dashboard';

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}

export function DashboardView() {
  const { data, isLoading, error, refetch, isFetching } = useDashboard();

  if (isLoading) {
    return <p className="text-sm text-neutral-500">Loading dashboard…</p>;
  }
  if (error || !data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-600">Failed to load dashboard.</p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <Button
          variant="ghost"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </Button>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-neutral-500">Books</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Total" value={data.books.total} />
          <Stat label="Published" value={data.books.byStatus.PUBLISHED ?? 0} />
          <Stat label="In review" value={data.books.byStatus.IN_REVIEW ?? 0} />
          <Stat label="Draft" value={data.books.byStatus.DRAFT ?? 0} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-neutral-500">Feedback</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Open queue" value={data.feedback.openQueue} />
          <Stat label="Total" value={data.feedback.total} />
          <Stat label="Resolved" value={data.feedback.byStatus.RESOLVED ?? 0} />
          <Stat label="Rejected" value={data.feedback.byStatus.REJECTED ?? 0} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-neutral-500">Users & jobs</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Users" value={data.users.total} />
          <Stat label="Suspended" value={data.users.suspended} />
          <Stat label="Active jobs" value={data.jobs.active} />
          <Stat label="Failed jobs" value={data.jobs.failed} />
        </div>
      </section>
    </div>
  );
}
