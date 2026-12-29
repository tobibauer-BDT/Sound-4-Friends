import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import session from 'express-session';
import argon2 from 'argon2';
import { createAuthApp } from '../server/auth-app.mjs';

const origin = 'http://localhost:3000';
let server;
let baseUrl;

before(async () => {
  const app = createAuthApp({
    passwordHash: await argon2.hash('test-password-123', { type: argon2.argon2id }),
    sessionSecret: 'test-secret-with-more-than-32-characters',
    origin,
    store: new session.MemoryStore(),
    secureCookies: false,
  });
  server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/auth`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test('Anmeldung, Sitzung und Abmeldung funktionieren serverseitig', async () => {
  const initial = await fetch(`${baseUrl}/session`);
  assert.deepEqual(await initial.json(), { authenticated: false });
  assert.equal(initial.headers.get('cache-control'), 'no-store');

  const wrong = await fetch(`${baseUrl}/login`, {
    method: 'POST', headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'wrong-password' }),
  });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.headers.get('set-cookie'), null);

  const login = await fetch(`${baseUrl}/login`, {
    method: 'POST', headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'test-password-123' }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie');
  assert.ok(cookie);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Strict/i);
  const sessionCookie = cookie.split(';')[0];

  const current = await fetch(`${baseUrl}/session`, { headers: { cookie: sessionCookie } });
  assert.deepEqual(await current.json(), { authenticated: true });

  const logout = await fetch(`${baseUrl}/logout`, {
    method: 'POST', headers: { origin, cookie: sessionCookie, 'content-type': 'application/json' }, body: '{}',
  });
  assert.equal(logout.status, 200);
  const afterLogout = await fetch(`${baseUrl}/session`, { headers: { cookie: sessionCookie } });
  assert.deepEqual(await afterLogout.json(), { authenticated: false });
});

test('Fremde Anfragequellen und ungültige Anmeldedaten werden abgewiesen', async () => {
  const foreign = await fetch(`${baseUrl}/login`, {
    method: 'POST', headers: { origin: 'https://example.org', 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'test-password-123' }),
  });
  assert.equal(foreign.status, 403);

  const invalid = await fetch(`${baseUrl}/login`, {
    method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}',
  });
  assert.equal(invalid.status, 400);
});

test('Wiederholte Anmeldeversuche werden begrenzt', async () => {
  let response;
  for (let attempt = 0; attempt < 12; attempt++) {
    response = await fetch(`${baseUrl}/login`, {
      method: 'POST', headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ password: 'wrong-password' }),
    });
    if (response.status === 429) break;
    assert.equal(response.status, 401);
  }
  assert.equal(response?.status, 429);
});

test('Bei HTTPS hinter dem Proxy wird ein Secure-Cookie gesetzt', async (t) => {
  const app = createAuthApp({
    passwordHash: await argon2.hash('test-password-123', { type: argon2.argon2id }),
    sessionSecret: 'test-secret-with-more-than-32-characters',
    origin: 'https://sound4friends.de',
    store: new session.MemoryStore(),
    secureCookies: true,
  });
  const listener = await new Promise(resolve => {
    const running = app.listen(0, '127.0.0.1', () => resolve(running));
  });
  t.after(() => new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve())));
  const url = `http://127.0.0.1:${listener.address().port}/api/auth/login`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      origin: 'https://sound4friends.de',
      'content-type': 'application/json',
      'x-forwarded-proto': 'https',
    },
    body: JSON.stringify({ password: 'test-password-123' }),
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('set-cookie') || '', /;\s*Secure/i);
});
