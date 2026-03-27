import { useMemo } from 'react';
import { buildMicrosoftAuthorizationUrl, clearSession, readSession } from '../auth';

export function LoginPage() {
  const existingSession = useMemo(() => {
    const raw = readSession();
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as {
        candidate: {
          name: string;
          email: string | null;
          lastLoginAt: string;
        };
      };
    } catch {
      return null;
    }
  }, []);

  async function handleLogin() {
    const authorizationUrl = await buildMicrosoftAuthorizationUrl();
    window.location.assign(authorizationUrl);
  }

  function handleLogout() {
    clearSession();
    window.location.reload();
  }

  return (
    <main className="shell">
      <section className="hero-card">
        <p className="eyebrow">user Portal</p>
        <h1>Sign in with Microsfoft</h1>
        <p className="lede">Start a secure OpenID Connect sign-in</p>

        {!existingSession && (
          <button className="microsoft-button" onClick={handleLogin} type="button">
            Continue with Microsoft
          </button>
        )}

        {existingSession ? (
          <button className="logout-button" onClick={handleLogout} type="button">
            Logout
          </button>
        ) : null}

        {existingSession ? (
          <div className="session-card">
            <strong>Last signed in candidate</strong>
            <span>{existingSession.candidate.name}</span>
            <span>{existingSession.candidate.email ?? "No email returned by provider"}</span>
            <span>Last login at {new Date(existingSession.candidate.lastLoginAt).toLocaleString()}</span>
          </div>
        ) : null}
      </section>
    </main>
  );
}
