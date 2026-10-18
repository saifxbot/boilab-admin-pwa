import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { TaxonomyPage } from '@/features/taxonomy/taxonomy-page';

export default function TaxonomyRoute() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <TaxonomyPage />
      </AppShell>
    </Protected>
  );
}
