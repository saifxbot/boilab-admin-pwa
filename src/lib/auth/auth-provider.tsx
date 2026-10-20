'use client';

import { useEffect } from 'react';
import { AuthProvider as OidcAuthProvider, useAuth } from 'react-oidc-context';
import { setAccessTokenGetter } from '@/lib/api/client';
import { oidcConfig } from './oidc-config';

/** Keeps the API client's Bearer token in sync with the OIDC session. */
function TokenBridge({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  useEffect(() => {
    setAccessTokenGetter(() => auth.user?.access_token);
  }, [auth.user]);

  /**
   * Global handler for 401/403 responses from the API client. On 401
   * (token expired/invalid) we sign the user out and let the OIDC context
   * re-authenticate on the next navigation.
   */
  useEffect(() => {
    const onAuthError = (event: CustomEvent<{ status: number }>) => {
      if (event.detail.status === 401) {
        void auth.removeUser().catch(() => undefined);
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener(
        'boilab:auth-error',
        onAuthError as EventListener,
      );
      return () => {
        window.removeEventListener(
          'boilab:auth-error',
          onAuthError as EventListener,
        );
      };
    }
    return undefined;
  }, [auth]);

  return <>{children}</>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <OidcAuthProvider {...oidcConfig}>
      <TokenBridge>{children}</TokenBridge>
    </OidcAuthProvider>
  );
}
