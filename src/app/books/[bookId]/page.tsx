import { Suspense } from 'react';
import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { BookDetailView } from '@/features/books/book-detail-view';

async function Resolver({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  return <BookDetailView bookId={bookId} />;
}

export default function BookDetailPage({
  params,
}: PageProps<'/books/[bookId]'>) {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <Suspense
          fallback={<p className="text-sm text-neutral-500">Loading…</p>}
        >
          <Resolver params={params} />
        </Suspense>
      </AppShell>
    </Protected>
  );
}
