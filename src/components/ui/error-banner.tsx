'use client';

import { useCallback } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ApiError } from '@/lib/api/client';

/**
 * User-friendly error messages keyed by backend error code.
 * Falls back to the raw `message` when no mapping exists.
 */
const ERROR_MESSAGES: Record<string, string> = {
  BAD_REQUEST: 'Invalid request. Please check your input and try again.',
  INVALID_TOKEN: 'Your session is invalid. Please sign in again.',
  LOGIN_REQUIRED: 'You need to sign in to access this area.',
  ACCOUNT_DISABLED: 'Your account has been disabled. Contact support.',
  FORBIDDEN: "You don't have permission to do this.",
  INSUFFICIENT_ROLE: "You don't have the required role for this action.",
  NOT_FOUND: 'The requested item was not found.',
  CONFLICT:
    'This change conflicts with the current version. Reload and try again.',
  STALE_RESOURCE_VERSION:
    'This item was updated by someone else. Reload and try again.',
  PRECONDITION_REQUIRED: 'A required condition is missing. Please try again.',
  PAYLOAD_TOO_LARGE: 'The file is too large. Please upload a smaller file.',
  VALIDATION_FAILED:
    'Validation failed. Please correct the errors and try again.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  SERVICE_UNAVAILABLE:
    'The service is temporarily unavailable. Please try again later.',
  INTERNAL_ERROR: 'Something went wrong on our end. Please try again later.',
  UNKNOWN: 'An unexpected error occurred.',
};

/**
 * Returns a user-friendly message for an ApiError.
 */
export function getErrorMessage(error: unknown): string {
  const apiError = error as ApiError | undefined;
  if (!apiError) return ERROR_MESSAGES.UNKNOWN;
  return (
    ERROR_MESSAGES[apiError.code] ?? apiError.message ?? ERROR_MESSAGES.UNKNOWN
  );
}

/**
 * Returns true when the error is a 401/403 auth error that should trigger sign-in.
 */
export function isAuthError(error: unknown): boolean {
  const apiError = error as ApiError | undefined;
  if (!apiError) return false;
  return apiError.status === 401 || apiError.status === 403;
}

interface ErrorBannerProps {
  error: unknown;
  onDismiss: () => void;
  onRetry?: () => void;
  className?: string;
}

/**
 * Standardized error banner. Shows a user-friendly message based on the
 * backend error code, with optional retry action.
 */
export function ErrorBanner({
  error,
  onDismiss,
  onRetry,
  className,
}: ErrorBannerProps) {
  const apiError = error as ApiError | undefined;
  const message = getErrorMessage(error);
  const isRetryable = !!onRetry && !isAuthError(error);

  const handleRetry = useCallback(() => {
    onRetry?.();
  }, [onRetry]);

  return (
    <div
      className={cn(
        'rounded-lg border border-red-200 bg-red-50 p-4 max-w-md',
        className,
      )}
      role="alert"
    >
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5 text-red-600" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-900">
            {apiError?.code === 'CONFLICT' ||
            apiError?.code === 'STALE_RESOURCE_VERSION'
              ? 'Conflict'
              : apiError?.status === 403
                ? 'Forbidden'
                : apiError?.status === 401
                  ? 'Session expired'
                  : 'Error'}
          </h3>
          <div className="mt-0.5 text-sm text-red-700">{message}</div>
          {apiError?.requestId && (
            <div className="mt-1 text-xs text-red-500 font-mono">
              Request ID: {apiError.requestId}
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onDismiss}
          className="text-red-700"
        >
          Dismiss
        </Button>
        {isRetryable && (
          <Button
            size="sm"
            onClick={handleRetry}
            className="text-neutral-900 bg-neutral-100 hover:bg-neutral-200"
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            {apiError?.code === 'CONFLICT' ||
            apiError?.code === 'STALE_RESOURCE_VERSION'
              ? 'Reload'
              : 'Retry'}
          </Button>
        )}
      </div>
    </div>
  );
}
