'use client';

import Link from 'next/link';
import { useAuth } from 'react-oidc-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const auth = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-base text-neutral-900">
            Boilab Admin
          </CardTitle>
          <p className="text-sm text-neutral-500">Staff console</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {auth.isAuthenticated ? (
            <Button asChild className="w-full">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          ) : (
            <Button
              className="w-full"
              disabled={auth.isLoading}
              onClick={() => {
                auth
                  .signinRedirect()
                  .catch((e) => console.error('[signin]', e));
              }}
            >
              {auth.isLoading ? 'Loading…' : 'Sign in'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
