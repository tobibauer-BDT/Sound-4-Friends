import express from 'express';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import argon2 from 'argon2';

const SESSION_MAX_AGE = 8 * 60 * 60 * 1000;

export function createAuthApp({ passwordHash, sessionSecret, origin, store, secureCookies }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use('/api/auth', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/auth', express.json({ limit: '2kb', strict: true }));
  app.use('/api/auth', session({
    name: 's4f.admin.sid',
    secret: sessionSecret,
    store,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'strict',
      secure: secureCookies,
      maxAge: SESSION_MAX_AGE,
    },
  }));

  const requireOrigin = (req, res, next) => {
    const expectedOrigin = typeof origin === 'function' ? origin(req) : origin;
    if (req.get('origin') !== expectedOrigin) {
      return res.status(403).json({ error: 'Ungültige Anfragequelle.' });
    }
    next();
  };
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Zu viele Anmeldeversuche. Bitte später erneut versuchen.' },
  });

  app.get('/api/auth/session', (req, res) => {
    res.json({ authenticated: req.session.authenticated === true });
  });

  app.post('/api/auth/login', requireOrigin, loginLimiter, async (req, res, next) => {
    const password = req.body?.password;
    if (typeof password !== 'string' || password.length === 0 || password.length > 1024) {
      return res.status(400).json({ error: 'Bitte ein gültiges Passwort eingeben.' });
    }
    try {
      if (!await argon2.verify(passwordHash, password)) {
        return res.status(401).json({ error: 'Das Passwort ist falsch.' });
      }
      req.session.regenerate((error) => {
        if (error) return next(error);
        req.session.authenticated = true;
        req.session.save((saveError) => {
          if (saveError) return next(saveError);
          res.json({ authenticated: true });
        });
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/auth/logout', requireOrigin, (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('s4f.admin.sid', { httpOnly: true, sameSite: 'strict', secure: secureCookies, path: '/' });
      res.json({ authenticated: false });
    });
  });

  app.use('/api/auth', (error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Ungültige Anfrage.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Anfrage ist zu groß.' });
    }
    console.error('Authentifizierungsfehler:', error.message);
    res.status(500).json({ error: 'Der Anmeldedienst ist nicht verfügbar.' });
  });
  return app;
}

export { SESSION_MAX_AGE };
