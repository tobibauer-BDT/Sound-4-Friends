import fs from 'node:fs';
import path from 'node:path';
import session from 'express-session';
import fileStore from 'session-file-store';
import argon2 from 'argon2';
import { createAuthApp, SESSION_MAX_AGE } from './auth-app.mjs';

const { ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET, ADMIN_APP_ORIGIN } = process.env;
if (!ADMIN_PASSWORD_HASH?.startsWith('$argon2id$') || !ADMIN_SESSION_SECRET || ADMIN_SESSION_SECRET.length < 32 || !ADMIN_APP_ORIGIN) {
  throw new Error('ADMIN_PASSWORD_HASH, ADMIN_SESSION_SECRET (mindestens 32 Zeichen) und ADMIN_APP_ORIGIN muessen gesetzt sein.');
}
const origin = new URL(ADMIN_APP_ORIGIN);
const localHttp = origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
if ((!localHttp && origin.protocol !== 'https:') || origin.origin !== ADMIN_APP_ORIGIN) {
  throw new Error('ADMIN_APP_ORIGIN muss eine HTTPS-Origin ohne Pfad sein (HTTP nur lokal).');
}
await argon2.verify(ADMIN_PASSWORD_HASH, '');

const sessionDirectory = path.resolve(process.env.ADMIN_SESSION_DIR || '.admin-sessions');
process.umask(0o077);
fs.mkdirSync(sessionDirectory, { recursive: true, mode: 0o700 });
if ((fs.statSync(sessionDirectory).mode & 0o077) !== 0) {
  throw new Error('Das Sitzungsverzeichnis darf nur fuer den Dienstbenutzer zugaenglich sein.');
}
const FileStore = fileStore(session);
const store = new FileStore({
  path: sessionDirectory,
  ttl: SESSION_MAX_AGE / 1000,
  reapInterval: 3600,
});
const app = createAuthApp({
  passwordHash: ADMIN_PASSWORD_HASH,
  sessionSecret: ADMIN_SESSION_SECRET,
  origin: origin.origin,
  store,
  secureCookies: !localHttp,
});
const port = Number(process.env.ADMIN_AUTH_PORT || 3002);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('ADMIN_AUTH_PORT muss eine gueltige Portnummer sein.');
}
app.listen(port, '127.0.0.1', () => {
  console.log(`Anmeldedienst erreichbar auf 127.0.0.1:${port}`);
});
