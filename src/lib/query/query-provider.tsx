'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ApiError } from '@/lib/api/client';

/**
 * Whether to retry a failed query/mutation.
 * Never retry client errors (4xx) except rate-limited (429).
 * Cap at 5 retry attempts.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 5) {
    return false;
  }

  const apiError = error as ApiError | undefined;
  const status = apiError?.status;

  // Never retry client errors except rate-limited (429).
  if (status && status >= 400 && status < 500 && status !== 429) {
    return false;
  }

  return true;
}

/**
 * Exponential backoff delay in ms: 1s, 2s, 4s, capped at 30s.
 */
function retryDelay(failureCount: number): number {
  return Math.min(1000 * 2 ** failureCount, 30_000);
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: shouldRetry,
            retryDelay,
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: shouldRetry,
            retryDelay,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
