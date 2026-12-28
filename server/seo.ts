import type { Episode } from '../types';
import { escapeXml, type PodcastData } from './podcast';
import { podcastMetadata } from '../shared/metadata';
import { OG_HEIGHT, OG_WIDTH } from './og-image';

const escape = escapeXml;

export function renderPage(template: string, data: PodcastData, episode?: Episode): string {
  const { show } = data;
  const base = show.siteUrl.replace(/\/+$/, '');
  const { url, title, description, socialDescription, image, socialImage, locale, structured } = podcastMetadata(show, episode);
  const imageUrl = new URL(image);
  const bodyImage = imageUrl.origin === new URL(show.siteUrl).origin && imageUrl.pathname.startsWith('/Uploads/')
    ? `${imageUrl.pathname}${imageUrl.search}${imageUrl.hash}`
    : image;
  const meta = `
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${escape(url)}" />
    <link rel="alternate" type="application/rss+xml" title="${escape(show.title)}" href="${escape(base)}/feed.rss" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escape(show.title)}" />
    <meta property="og:locale" content="${escape(locale)}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(socialDescription)}" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:image" content="${escape(socialImage)}" />
    <meta property="og:image:width" content="${OG_WIDTH}" />
    <meta property="og:image:height" content="${OG_HEIGHT}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="${escape(title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(socialDescription)}" />
    <meta name="twitter:image" content="${escape(socialImage)}" />
    <meta name="twitter:image:alt" content="${escape(title)}" />
    <script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>`;
  const body = episode
    ? `<main><h1>${escape(episode.title)}</h1><p>${escape(episode.description)}</p><img src="${escape(bodyImage)}" alt="${escape(episode.title)}" />${episode.date ? `<p>${escape(episode.date)}</p>` : ''}${episode.audioUrl ? `<audio controls src="${escape(episode.audioUrl)}"></audio>` : '<p>Audio nicht verfügbar.</p>'}<p><a href="/">Alle Folgen</a></p></main>`
    : `<main><h1>${escape(show.title)}</h1><p>${escape(show.description)}</p><img src="${escape(bodyImage)}" alt="${escape(show.title)}" /><h2>Alle Folgen</h2><ul>${data.episodes.map(ep => `<li><a href="/episode/${encodeURIComponent(ep.id)}">${escape(ep.title)}</a> – ${escape(ep.description)}</li>`).join('')}</ul><a href="/feed.rss">RSS-Feed</a></main>`;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace('</head>', `${meta}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export function renderSitemap(data: PodcastData): string {
  const base = data.show.siteUrl.replace(/\/+$/, '');
  const urls = [`${base}/`, ...data.episodes.map(ep => `${base}/episode/${encodeURIComponent(ep.id)}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${escape(url)}</loc></url>`).join('')}</urlset>`;
}
