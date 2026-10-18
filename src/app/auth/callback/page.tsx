'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from 'react-oidc-context';

/**
 * Cognito redirects here after login. react-oidc-context completes the code
 * exchange automatically (onSigninCallback); we then route into the app.
 */
export default function AuthCallbackPage() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.isAuthenticated) {
      router.replace('/dashboard');
    } else if (auth.error) {
      router.replace('/');
    }
  }, [auth.isAuthenticated, auth.error, router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-neutral-600">
      {auth.error
        ? `Sign-in failed: ${auth.error.message}`
        : 'Completing sign-in…'}
    </div>
  );
}
