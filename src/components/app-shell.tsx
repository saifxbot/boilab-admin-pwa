'use client';

import { useAuth } from 'react-oidc-context';
import { Button } from '@/components/ui/button';
import { cognitoLogoutUrl } from '@/lib/auth/oidc-config';
import { groupsFromUser, highestRole } from '@/lib/auth/rbac';

export function AppShell({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const email =
    (auth.user?.profile.email as string | undefined) ??
    (auth.user?.profile['cognito:username'] as string | undefined) ??
    'staff';
  const role = highestRole(groupsFromUser(auth.user));

  const logout = async () => {
    await auth.removeUser();
    window.location.href = cognitoLogoutUrl();
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <span className="font-semibold">Boilab Admin</span>
          <div className="flex items-center gap-4 text-sm text-neutral-600">
            <span>
              {email}
              {role ? ` · ${role}` : ''}
            </span>
            <Button variant="outline" size="sm" onClick={() => void logout()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
