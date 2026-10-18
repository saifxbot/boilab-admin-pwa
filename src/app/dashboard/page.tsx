import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { DashboardView } from '@/features/dashboard/dashboard-view';

export default function DashboardPage() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <DashboardView />
      </AppShell>
    </Protected>
  );
}
