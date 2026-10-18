import createClient from 'openapi-fetch';
import { env } from '@/config/env';
import type { paths } from './schema';

/**
 * Typed backend client. Generated `paths` include the `/api/v1` prefix, so the
 * base URL is the backend ORIGIN only.
 *
 * The backend wraps every success in `{ data, meta }` and every error in
 * `{ error: { code, message, requestId } }`; the generated types describe the
 * inner payload, so responses are unwrapped via `unwrap()`.
 */
export const client = createClient<paths>({ baseUrl: env.apiBaseUrl });

// --- auth token wiring ------------------------------------------------------
let accessTokenGetter: () => string | undefined = () => undefined;

/** Registered by the auth provider so requests can attach the Bearer token. */
export function setAccessTokenGetter(fn: () => string | undefined): void {
  accessTokenGetter = fn;
}

client.use({
  onRequest({ request }) {
    const token = accessTokenGetter();
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    // Backend requires an Idempotency-Key on high-impact creates; harmless on
    // the rest. If-Match is attached per-request by feature hooks.
    if (request.method === 'POST' && !request.headers.has('Idempotency-Key')) {
      request.headers.set('Idempotency-Key', crypto.randomUUID());
    }
    return request;
  },
});

// --- envelope + errors ------------------------------------------------------
export interface ApiError {
  status: number;
  code: string;
  message: string;
  requestId?: string;
}

interface ErrorBody {
  error?: { code?: string; message?: string; requestId?: string };
}

interface SuccessEnvelope<T> {
  data: T;
  meta?: unknown;
}

/**
 * Unwrap an openapi-fetch result: throw a normalized ApiError on failure,
 * otherwise return the inner `data` payload.
 */
export function unwrap<T>(result: {
  data?: unknown;
  error?: unknown;
  response: Response;
}): T {
  if (!result.response.ok || result.error !== undefined) {
    const body = (result.error ?? result.data) as ErrorBody | undefined;
    throw {
      status: result.response.status,
      code: body?.error?.code ?? 'UNKNOWN',
      message:
        body?.error?.message ??
        result.response.statusText ??
        'Request failed',
      requestId: body?.error?.requestId,
    } satisfies ApiError;
  }
  return (result.data as SuccessEnvelope<T>).data;
}
