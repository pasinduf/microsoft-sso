import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useSearchParams } from 'react-router-dom';
import { exchangeMicrosoftCode } from '../api';
import {
  clearStoredAuthState,
  persistSession,
  readStoredAuthState,
} from '../auth';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const providerError = searchParams.get('error');
  const providerErrorDescription = searchParams.get('error_description');
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const redirectUri = import.meta.env.VITE_MICROSOFT_REDIRECT_URI;
  const stored = useMemo(() => readStoredAuthState(), []);
  const callbackError = providerError
    ? (providerErrorDescription ?? providerError)
    : !code || !state || !redirectUri
      ? "Missing Microsoft callback parameters."
      : !stored.state || !stored.nonce || stored.state !== state
        ? "The Microsoft sign-in state did not match. Please try again."
        : null;

  const authQuery = useQuery({
    queryKey: ['microsoft-auth', code, state],
    enabled: !callbackError,
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!code || !redirectUri || !stored.nonce) {
        throw new Error('Missing Microsoft callback parameters.');
      }

      const session = await exchangeMicrosoftCode({
        code,
        redirectUri,
        nonce: stored.nonce,
      });

      persistSession(JSON.stringify(session));
      clearStoredAuthState();

      return session;
    },
  });

  const error =
    callbackError ?? (authQuery.error instanceof Error ? authQuery.error.message : null);

  return (
    <main className="shell">
      <section className="hero-card">
        <p className="eyebrow">User Portal</p>
        <h1>Microsoft callback</h1>
        {authQuery.isSuccess ? <Navigate to="/" replace /> : null}
        {error ? (
          <p className="error-text">{error}</p>
        ) : (
          <p className="lede">Completing Microsoft sign-in...</p>
        )}
      </section>
    </main>
  );
}
