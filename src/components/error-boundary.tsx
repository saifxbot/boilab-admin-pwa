'use client';

import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: (props: { error: Error; reset: () => void }) => ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Catches unhandled errors in its subtree and renders a fallback UI instead of
 * a blank screen. Call reset() to attempt re-rendering children.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // In production we could forward to Sentry here.
    console.error('[ErrorBoundary]', _error, _info);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      const { fallback } = this.props;
      const defaultFallback = ({
        error,
        reset,
      }: {
        error: Error;
        reset: () => void;
      }) => (
        <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 max-w-md">
            <h2 className="text-lg font-semibold text-red-900">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-red-700">{error.message}</p>
            <button
              onClick={reset}
              className="mt-4 px-4 py-2 text-sm font-medium text-neutral-900 bg-neutral-200 rounded hover:bg-neutral-300"
            >
              Try again
            </button>
          </div>
        </div>
      );
      const Fallback = fallback ?? defaultFallback;
      return <Fallback error={this.state.error} reset={this.reset} />;
    }
    return this.props.children;
  }
}

/**
 * Convenience wrapper that always renders children unless an error occurs.
 */
export function withErrorBoundary({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: Props['fallback'];
}) {
  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>;
}
