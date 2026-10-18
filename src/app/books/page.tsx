import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { BooksView } from '@/features/books/books-view';

export default function BooksPage() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <BooksView />
      </AppShell>
    </Protected>
  );
}
