import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { AuditView } from '@/features/audit/audit-view';

export default function AuditRoute() {
  return (
    <Protected minimumRole="ADMIN">
      <AppShell>
        <AuditView />
      </AppShell>
    </Protected>
  );
}
