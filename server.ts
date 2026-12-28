import express from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateFeed, readPodcastData } from './server/podcast';
import { ogJpegFor } from './server/og-image';
import { renderPage, renderSitemap } from './server/seo';

const root = path.dirname(fileURLToPath(import.meta.url));

export async function createApp({ production = process.env.NODE_ENV === 'production' } = {}) {
  const app = express();
  const vite = production ? null : await (await import('vite')).createServer({
    server: { middlewareMode: true },
    appType: 'custom'
  });

  app.get('/api/podcast', async (_req, res) => {
    try {
      res.json(await readPodcastData());
    } catch (error) {
      console.error('Podcastdaten konnten nicht geladen werden:', error);
      res.status(503).json({ error: 'Podcastdaten sind derzeit nicht verfügbar.' });
    }
  });

  app.get('/feed.rss', async (_req, res) => {
    try {
      const { xml, excluded } = generateFeed(await readPodcastData());
      if (excluded.length) console.warn('Nicht im RSS-Feed:', excluded.join('; '));
      res.type('application/rss+xml').send(xml);
    } catch (error) {
      console.error('RSS-Feed konnte nicht erzeugt werden:', error);
      res.status(503).type('text/plain').send('RSS-Feed ist derzeit nicht verfügbar.');
    }
  });
  app.get('/rss/feed.rss', (_req, res) => res.redirect(301, '/feed.rss'));

  app.get('/robots.txt', async (_req, res) => {
    try {
      const { show } = await readPodcastData();
      res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${show.siteUrl.replace(/\/+$/, '')}/sitemap.xml\n`);
    } catch (error) {
      console.error('robots.txt konnte nicht erzeugt werden:', error);
      res.status(503).type('text/plain').send('robots.txt ist derzeit nicht verfügbar.');
    }
  });
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      res.type('application/xml').send(renderSitemap(await readPodcastData()));
    } catch (error) {
      console.error('Sitemap konnte nicht erzeugt werden:', error);
      res.status(503).type('text/plain').send('Sitemap ist derzeit nicht verfügbar.');
    }
  });

  const sendOg = async (res: express.Response, episodeId?: string) => {
    try {
      const data = await readPodcastData();
      const episode = episodeId ? data.episodes.find(ep => ep.id === episodeId) : undefined;
      if (episodeId && !episode) return res.status(404).type('text/plain').send('Folge nicht gefunden.');
      const jpeg = await ogJpegFor(data, episode);
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      res.type('image/jpeg').send(jpeg);
    } catch (error) {
      console.error('Open-Graph-Bild konnte nicht erzeugt werden:', error);
      res.status(503).type('text/plain').send('Die Linkvorschau ist derzeit nicht verfügbar.');
    }
  };
  app.get('/og/home.jpg', (_req, res) => sendOg(res));
  app.get('/og/episode/:id.jpg', (req, res) => sendOg(res, req.params.id));

  app.use('/Uploads', express.static(path.join(root, 'Uploads')));
  if (vite) app.use(vite.middlewares);
  else app.use(express.static(path.join(root, 'dist'), { index: false }));

  app.use(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.sendStatus(404);
    const episodeMatch = /^\/episode\/([a-zA-Z0-9_-]+)\/?$/.exec(req.path);
    const knownPage = ['/', '/artists', '/faq', '/kontakt', '/impressum', '/datenschutz', '/admin', '/admin/dashboard'].includes(req.path);
    if (!knownPage && !episodeMatch) return res.sendStatus(404);
    try {
      const data = await readPodcastData();
      const episode = episodeMatch ? data.episodes.find(ep => ep.id === episodeMatch[1]) : undefined;
      if (episodeMatch && !episode) return res.status(404).type('text/plain').send('Folge nicht gefunden.');
      let html = await readFile(path.join(root, production ? 'dist/index.html' : 'index.html'), 'utf8');
      if (vite) html = await vite.transformIndexHtml(req.originalUrl, html);
      if (req.path === '/' || episode) {
        html = renderPage(html, data, episode);
      } else {
        res.setHeader('X-Robots-Tag', 'noindex');
      }
      res.type('html').send(html);
    } catch (error) {
      console.error('Seite konnte nicht geladen werden:', error);
      res.status(503).type('text/plain').send('Die Seite ist derzeit nicht verfügbar.');
    }
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createApp().then(app => {
    app.listen(port, '0.0.0.0', () => console.log(`Server running on http://localhost:${port}`));
  }).catch(error => {
    console.error('Server konnte nicht gestartet werden:', error);
    process.exitCode = 1;
  });
}
