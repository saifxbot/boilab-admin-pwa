import { AppShell } from '@/components/app-shell';
import { Protected } from '@/components/auth/protected';
import { FeedbackView } from '@/features/feedback/feedback-view';

export default function FeedbackRoute() {
  return (
    <Protected minimumRole="REVIEWER">
      <AppShell>
        <FeedbackView />
      </AppShell>
    </Protected>
  );
}
