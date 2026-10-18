import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { PeoplePage } from '@/features/people/people-page';

export default function PeopleRoute() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <PeoplePage />
      </AppShell>
    </Protected>
  );
}
