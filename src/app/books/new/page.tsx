import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { BookForm } from '@/features/books/client-book-form';

export default function NewBookPage() {
  return (
    <Protected minimumRole="EDITOR">
      <AppShell>
        <BookForm />
      </AppShell>
    </Protected>
  );
}
