/**
 * Typed access to the public runtime config. All values are build-time
 * NEXT_PUBLIC_* envs (no secrets — this is a public SPA; the backend enforces
 * authorization).
 *
 * Required vars are validated at module load. In dev we warn; during `next
 * build` we throw so a misconfigured environment never deploys.
 */
function isBuildTime(): boolean {
  return (
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.NODE_ENV === 'production'
  );
}

function required(name: string, value: string | undefined): string {
  if (!value) {
    const msg = `[env] Missing ${name}. Set it in .env.local (or your hosting platform's build env).`;
    if (isBuildTime()) {
      throw new Error(msg);
    }
    console.warn(msg);
  }
  return value ?? '';
}

export const env = {
  apiBaseUrl: required(
    'NEXT_PUBLIC_API_BASE_URL',
    process.env.NEXT_PUBLIC_API_BASE_URL,
  ),
  cognito: {
    authority: required(
      'NEXT_PUBLIC_COGNITO_AUTHORITY',
      process.env.NEXT_PUBLIC_COGNITO_AUTHORITY,
    ),
    clientId: required(
      'NEXT_PUBLIC_COGNITO_CLIENT_ID',
      process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
    ),
    hostedUi: required(
      'NEXT_PUBLIC_COGNITO_HOSTED_UI',
      process.env.NEXT_PUBLIC_COGNITO_HOSTED_UI,
    ),
    redirectUri: required(
      'NEXT_PUBLIC_REDIRECT_URI',
      process.env.NEXT_PUBLIC_REDIRECT_URI,
    ),
    postLogoutRedirectUri: required(
      'NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI',
      process.env.NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI,
    ),
    scope: process.env.NEXT_PUBLIC_COGNITO_SCOPE ?? 'openid email profile',
  },
} as const;
