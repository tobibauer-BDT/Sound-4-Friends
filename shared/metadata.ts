import type { Episode } from '../types';
import type { PodcastShow } from '../server/podcast';

export function socialText(value: string, max = 200): string {
  const single = value.replace(/\s+/g, ' ').trim();
  if (single.length <= max) return single;
  return `${single.slice(0, max - 1).trimEnd()}…`;
}

export function podcastMetadata(show: PodcastShow, episode?: Episode) {
  const base = show.siteUrl.replace(/\/+$/, '');
  const url = episode ? `${base}/episode/${encodeURIComponent(episode.id)}` : `${base}/`;
  const title = episode ? `${episode.title} | ${show.title}` : show.title;
  const description = episode?.description || show.description;
  const socialDescription = socialText(description);
  const image = episode?.imageUrl || show.imageUrl;
  const socialImage = episode ? `${base}/og/episode/${encodeURIComponent(episode.id)}.jpg` : `${base}/og/home.jpg`;
  const locale = show.language.toLowerCase() === 'de' ? 'de_DE' : show.language.replace('-', '_');
  const structured = episode ? {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: episode.title,
    description: episode.description,
    url,
    image,
    ...(episode.date ? { datePublished: episode.date } : {}),
    ...(episode.audioUrl ? { associatedMedia: { '@type': 'AudioObject', contentUrl: episode.audioUrl } } : {}),
    partOfSeries: { '@type': 'PodcastSeries', name: show.title, url: `${base}/` }
  } : {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    name: show.title,
    description: show.description,
    url,
    image,
    inLanguage: show.language,
    webFeed: `${base}/feed.rss`,
    author: { '@type': 'Organization', name: show.author }
  };
  return { title, description, socialDescription, image, socialImage, locale, url, structured };
}
