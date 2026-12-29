import { randomBytes } from 'node:crypto';
import session from 'express-session';
import argon2 from 'argon2';
import { createAuthApp } from './auth-app.mjs';

// Nur für `npm run dev`; im Live-Betrieb läuft server/auth-server.mjs.
export function devAuthPlugin(password) {
  return {
    name: 's4f-dev-auth',
    apply: 'serve',
    async configureServer(server) {
      if (!password) {
        server.config.logger.warn('Admin-Anmeldung: ADMIN_PASSWORD fehlt in .env.local.');
        return;
      }
      const app = createAuthApp({
        passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
        sessionSecret: randomBytes(32).toString('hex'),
        origin: req => `http://${req.headers.host}`,
        store: new session.MemoryStore(),
        secureCookies: false,
      });
      server.middlewares.use((req, res, next) => (
        req.url.startsWith('/api/auth/') ? app(req, res, next) : next()
      ));
    },
  };
}
