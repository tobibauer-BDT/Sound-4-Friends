import React, { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';

type AuthStatus = 'checking' | 'signedOut' | 'signedIn' | 'unavailable';

async function authRequest(path: string, password?: string, signal?: AbortSignal): Promise<boolean> {
  const response = await fetch(`/api/auth/${path}`, {
    method: path === 'session' ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: path === 'session' ? undefined : { 'Content-Type': 'application/json' },
    body: path === 'session' ? undefined : JSON.stringify(password === undefined ? {} : { password }),
    signal,
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Der Anmeldedienst ist nicht erreichbar oder falsch eingerichtet.');
  }
  const data: unknown = await response.json();
  if (typeof data !== 'object' || data === null) {
    throw new Error('Ungültige Antwort vom Anmeldedienst.');
  }
  if (!response.ok) {
    const message = 'error' in data && typeof data.error === 'string' ? data.error : 'Die Anmeldung ist fehlgeschlagen.';
    throw new Error(message);
  }
  if (!('authenticated' in data) || typeof data.authenticated !== 'boolean') {
    throw new Error('Ungültige Antwort vom Anmeldedienst.');
  }
  return data.authenticated;
}

export const AdminAuth: React.FC = () => {
  const [status, setStatus] = useState<AuthStatus>('checking');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    authRequest('session', undefined, controller.signal)
      .then(authenticated => setStatus(authenticated ? 'signedIn' : 'signedOut'))
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Der Anmeldedienst ist nicht erreichbar. Bitte Server und Verbindung prüfen.');
          setStatus('unavailable');
        }
      });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (status !== 'signedIn') return;
    const controller = new AbortController();
    const check = () => {
      authRequest('session', undefined, controller.signal)
        .then(authenticated => {
          if (!authenticated) setStatus('signedOut');
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setError('Der Anmeldedienst ist nicht erreichbar. Bitte Server und Verbindung prüfen.');
            setStatus('unavailable');
          }
        });
    };
    const timer = window.setInterval(check, 60_000);
    window.addEventListener('focus', check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', check);
    };
  }, [status]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!await authRequest('login', password)) throw new Error('Die Anmeldung ist fehlgeschlagen.');
      setPassword('');
      setStatus('signedIn');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Die Anmeldung ist fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setError('');
    try {
      await authRequest('logout');
      setStatus('signedOut');
    } catch {
      setError('Abmelden fehlgeschlagen. Bitte versuche es erneut.');
    }
  };

  if (status === 'signedIn') {
    return <AdminLayout onLogout={handleLogout} logoutError={error} />;
  }

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-card p-8">
        <LockKeyhole className="text-accent mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-white">Admin-Anmeldung</h1>
        {status === 'checking' ? (
          <p className="mt-4 text-gray-400" role="status">Anmeldung wird geprüft ...</p>
        ) : status === 'unavailable' ? (
          <>
            <p className="mt-4 text-red-400" role="alert">{error}</p>
            <button type="button" onClick={() => { setError(''); setStatus('checking'); setRetry(value => value + 1); }} className="mt-4 rounded-lg bg-accent px-4 py-2 font-bold text-black">
              Erneut versuchen
            </button>
          </>
        ) : (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label htmlFor="admin-password" className="block text-sm font-medium text-gray-300">Passwort</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password}
              onChange={event => setPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-dark p-3 text-white focus:border-accent focus:outline-hidden" />
            {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-accent px-4 py-3 font-bold text-black disabled:opacity-50">
              {busy ? 'Anmeldung läuft ...' : 'Anmelden'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
