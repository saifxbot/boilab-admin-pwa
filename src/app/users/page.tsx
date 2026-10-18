import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { UsersView } from '@/features/users/users-view';

export default function UsersRoute() {
  return (
    <Protected minimumRole="ADMIN">
      <AppShell>
        <UsersView />
      </AppShell>
    </Protected>
  );
}
