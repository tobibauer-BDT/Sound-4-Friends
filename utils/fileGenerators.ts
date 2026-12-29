import type { Episode, PodcastMetadata } from '../types';

/**
 * Generates the robots.txt content
 */
export const generateRobotsTxt = (meta: PodcastMetadata): string => {
  const sitemapUrl = `${meta.siteUrl.replace(/\/$/, '')}/sitemap.xml`;
  
  return `User-agent: *
Allow: /

# Admin-Bereich nicht fuer Suchmaschinen indexieren
Disallow: /admin/

# Sitemap
Sitemap: ${sitemapUrl}`;
};

/**
 * Generates the sitemap.xml content
 */
export const generateSitemap = (meta: PodcastMetadata, episodes: Episode[]): string => {
  const baseUrl = meta.siteUrl.replace(/\/$/, '');
  const today = new Date().toISOString().split('T')[0];

  // Static Pages
  const staticPages = [
    { url: baseUrl, priority: '1.0', changefreq: 'weekly' },
    { url: `${baseUrl}/#/about`, priority: '0.5', changefreq: 'monthly' },
    { url: `${baseUrl}/#/rss`, priority: '0.4', changefreq: 'monthly' },
  ];

  const staticXml = staticPages.map(page => `
  <url>
    <loc>${page.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('');

  // Episode Pages
  const episodeXml = episodes.map(ep => {
    const date = ep.publishDate?.split('T')[0];
    return `
  <url>
    <loc>${baseUrl}/#/episode/${ep.slug}</loc>
    ${date ? `<lastmod>${date}</lastmod>` : ''}
    <changefreq>never</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticXml}
${episodeXml}
</urlset>`;
};