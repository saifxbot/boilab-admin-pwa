import type { AuthProviderProps } from 'react-oidc-context';
import { WebStorageStateStore } from 'oidc-client-ts';
import { env } from '@/config/env';

/**
 * Cognito OIDC settings — Authorization Code + PKCE via the Hosted UI.
 * oidc-client-ts performs PKCE automatically for the `code` flow.
 */
export const oidcConfig: AuthProviderProps = {
  authority: env.cognito.authority,
  client_id: env.cognito.clientId,
  redirect_uri: env.cognito.redirectUri,
  post_logout_redirect_uri: env.cognito.postLogoutRedirectUri,
  response_type: 'code',
  scope: env.cognito.scope,
  // Keep tokens out of localStorage; session storage is cleared on tab close.
  userStore:
    typeof window !== 'undefined'
      ? new WebStorageStateStore({ store: window.sessionStorage })
      : undefined,
  // Strip ?code&state from the URL after the redirect completes.
  onSigninCallback: () => {
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname,
    );
  },
};

/**
 * Cognito's logout is not standard OIDC end-session — it uses the Hosted UI
 * /logout endpoint. Call this instead of signoutRedirect().
 */
export function cognitoLogoutUrl(): string {
  const u = new URL(`${env.cognito.hostedUi}/logout`);
  u.searchParams.set('client_id', env.cognito.clientId);
  u.searchParams.set('logout_uri', env.cognito.postLogoutRedirectUri);
  return u.toString();
}
