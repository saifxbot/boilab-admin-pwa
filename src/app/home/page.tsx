import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { HomeView } from '@/features/home/home-view';

export default function HomeRoute() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <HomeView />
      </AppShell>
    </Protected>
  );
}
