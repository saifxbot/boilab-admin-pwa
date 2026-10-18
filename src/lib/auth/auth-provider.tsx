'use client';

import { useEffect } from 'react';
import {
  AuthProvider as OidcAuthProvider,
  useAuth,
} from 'react-oidc-context';
import { setAccessTokenGetter } from '@/lib/api/client';
import { oidcConfig } from './oidc-config';

/** Keeps the API client's Bearer token in sync with the OIDC session. */
function TokenBridge({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  useEffect(() => {
    setAccessTokenGetter(() => auth.user?.access_token);
  }, [auth.user]);
  return <>{children}</>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <OidcAuthProvider {...oidcConfig}>
      <TokenBridge>{children}</TokenBridge>
    </OidcAuthProvider>
  );
}
