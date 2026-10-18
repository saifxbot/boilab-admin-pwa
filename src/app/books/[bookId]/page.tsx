import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { BookDetailView } from '@/features/books/book-detail-view';

export default async function BookDetailPage({
  params,
}: PageProps<'/books/[bookId]'>) {
  const { bookId } = await params;
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <BookDetailView bookId={bookId} />
      </AppShell>
    </Protected>
  );
}
