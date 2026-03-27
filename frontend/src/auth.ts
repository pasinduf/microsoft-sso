const storageKeys = {
  state: "user-login.microsoft.state",
  nonce: "user-login.microsoft.nonce",
  session: "user-login.session",
};

export function buildMicrosoftAuthorizationUrl() {
  const clientId = import.meta.env.VITE_MICROSOFT_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_MICROSOFT_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    throw new Error(
      'Missing Microsoft frontend environment variables',
    );
  }

  const state = crypto.randomUUID();
  const nonce = crypto.randomUUID();

  sessionStorage.setItem(storageKeys.state, state);
  sessionStorage.setItem(storageKeys.nonce, nonce);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirectUri: redirectUri,
    scope: "openid profile email User.Read",
    response_mode: "query",
    state,
    nonce,
  });

  return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
}

export function readStoredAuthState() {
  return {
    state: sessionStorage.getItem(storageKeys.state),
    nonce: sessionStorage.getItem(storageKeys.nonce),
  };
}

export function clearStoredAuthState() {
  sessionStorage.removeItem(storageKeys.state);
  sessionStorage.removeItem(storageKeys.nonce);
}

export function persistSession(value: string) {
  localStorage.setItem(storageKeys.session, value);
}

export function readSession() {
  return localStorage.getItem(storageKeys.session);
}

export function clearSession() {
  localStorage.removeItem(storageKeys.session);
  clearStoredAuthState();
}
