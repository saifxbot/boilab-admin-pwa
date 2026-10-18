'use client';

import { useEffect } from 'react';
import { useAuth } from 'react-oidc-context';
import {
  groupsFromUser,
  hasMinimumRole,
  type StaffRole,
} from '@/lib/auth/rbac';

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-8 text-sm text-neutral-600">
      {children}
    </div>
  );
}

/**
 * Gate a subtree behind authentication (and optionally a minimum staff role).
 * Unauthenticated users are redirected to the Cognito Hosted UI.
 */
export function Protected({
  children,
  minimumRole,
}: {
  children: React.ReactNode;
  minimumRole?: StaffRole;
}) {
  const auth = useAuth();

  useEffect(() => {
    if (
      !auth.isLoading &&
      !auth.isAuthenticated &&
      !auth.activeNavigator &&
      !auth.error
    ) {
      void auth.signinRedirect();
    }
  }, [auth]);

  if (auth.error) {
    return <FullScreen>Sign-in error: {auth.error.message}</FullScreen>;
  }
  if (auth.isLoading || !auth.isAuthenticated) {
    return <FullScreen>Signing you in…</FullScreen>;
  }

  const groups = groupsFromUser(auth.user);
  if (minimumRole && !hasMinimumRole(groups, minimumRole)) {
    return (
      <FullScreen>
        You don’t have access to this area (requires {minimumRole}).
      </FullScreen>
    );
  }

  return <>{children}</>;
}
