import { Suspense } from 'react';
import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { BookEditView } from '@/features/books/book-edit-view';

async function Resolver({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  return <BookEditView bookId={bookId} />;
}

export default function EditBookPage({
  params,
}: PageProps<'/books/[bookId]/edit'>) {
  return (
    <Protected minimumRole="EDITOR">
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
