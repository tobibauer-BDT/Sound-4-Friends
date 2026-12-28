import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Episode } from '../types';

export interface PodcastShow {
  title: string;
  description: string;
  siteUrl: string;
  imageUrl: string;
  language: string;
  author: string;
  category: string;
  explicit: boolean;
  ownerName?: string;
  ownerEmail?: string;
}

export interface PodcastData {
  show: PodcastShow;
  episodes: Episode[];
}

const defaultDataPath = fileURLToPath(new URL('../data/podcast.json', import.meta.url));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validatePodcastData(value: unknown): asserts value is PodcastData {
  if (!isRecord(value) || !isRecord(value.show) || !Array.isArray(value.episodes)) {
    throw new Error('Podcastdaten benötigen show und episodes.');
  }
  const show = value.show;
  for (const key of ['title', 'description', 'siteUrl', 'imageUrl', 'language', 'author', 'category']) {
    if (typeof show[key] !== 'string' || !(show[key] as string).trim()) {
      throw new Error(`Podcastfeld ${key} fehlt.`);
    }
  }
  if (typeof show.explicit !== 'boolean' || !isHttpUrl(String(show.siteUrl)) || !isHttpUrl(String(show.imageUrl))) {
    throw new Error('Ungültige Podcast-URLs oder Explicit-Kennzeichnung.');
  }
  if (!/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(String(show.language))) throw new Error('Ungültige Podcast-Sprache.');
  for (const key of ['ownerName', 'ownerEmail']) {
    if (show[key] !== undefined && typeof show[key] !== 'string') {
      throw new Error(`Ungültiges Podcastfeld ${key}.`);
    }
    if (Boolean(show.ownerName) !== Boolean(show.ownerEmail)) throw new Error('Owner-Name und Owner-E-Mail müssen gemeinsam angegeben werden.');
  }

  const ids = new Set<string>();
  for (const episode of value.episodes) {
    if (!isRecord(episode)) throw new Error('Ungültige Episode.');
    for (const key of ['id', 'title', 'description', 'audioUrl', 'imageUrl', 'date', 'duration']) {
      if (typeof episode[key] !== 'string') throw new Error(`Episodenfeld ${key} fehlt.`);
    }
    const id = episode.id as string;
    if (!/^[a-zA-Z0-9_-]+$/.test(id) || ids.has(id)) throw new Error(`Ungültige oder doppelte Episoden-ID: ${id}`);
    ids.add(id);
    if (!(episode.title as string).trim() || !(episode.description as string).trim() ||
        !isHttpUrl(episode.imageUrl as string) ||
        (episode.audioUrl && !isHttpUrl(episode.audioUrl as string))) {
      throw new Error(`Ungültiger Titel, Beschreibung oder Medien-URL für ${id}.`);
    }
    if (episode.audioBytes !== undefined && (!Number.isSafeInteger(episode.audioBytes) || Number(episode.audioBytes) <= 0)) {
      throw new Error(`Ungültige Dateigröße für ${id}.`);
    }
    if (episode.date && !isValidDate(episode.date as string)) throw new Error(`Ungültiges Veröffentlichungsdatum für ${id}.`);
    if (episode.duration && !isValidDuration(episode.duration as string)) throw new Error(`Ungültige Dauer für ${id}.`);
    if (episode.audioType !== undefined && !['audio/mpeg', 'audio/mp4', 'audio/aac'].includes(String(episode.audioType))) {
      throw new Error(`Ungültiger Audio-MIME-Typ für ${id}.`);
    }
    for (const key of ['episodeNumber', 'season', 'playCount']) {
      if (episode[key] !== undefined && (!Number.isSafeInteger(episode[key]) || Number(episode[key]) < (key === 'playCount' ? 0 : 1))) {
        throw new Error(`Ungültiges Episodenfeld ${key} für ${id}.`);
      }
    }
    for (const key of ['author', 'genre', 'feedImageUrl']) {
      if (episode[key] !== undefined && typeof episode[key] !== 'string') {
        throw new Error(`Ungültiges Episodenfeld ${key} für ${id}.`);
      }
      if (episode.feedImageUrl !== undefined && !isHttpUrl(episode.feedImageUrl as string)) throw new Error(`Ungültige RSS-Cover-URL für ${id}.`);
    }
    if (episode.explicit !== undefined && typeof episode.explicit !== 'boolean') throw new Error(`Ungültige Explicit-Kennzeichnung für ${id}.`);
    if (episode.episodeType !== undefined && !['full', 'trailer', 'bonus'].includes(String(episode.episodeType))) throw new Error(`Ungültiger Episodentyp für ${id}.`);
  }
}

export async function readPodcastData(): Promise<PodcastData> {
  const filename = process.env.PODCAST_DATA_PATH ? path.resolve(process.env.PODCAST_DATA_PATH) : defaultDataPath;
  const data: unknown = JSON.parse(await readFile(filename, 'utf8'));
  validatePodcastData(data);
  return data;
}

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[char] || char);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isValidDuration(value: string): boolean {
  if (/^\d+$/.test(value)) return true;
  const parts = value.split(':');
  if (parts.length < 2 || parts.length > 3 || !parts.every(part => /^\d+$/.test(part))) return false;
  return parts.slice(1).every(part => Number(part) < 60);
}

export function feedEpisodes(episodes: Episode[]): { included: Episode[]; excluded: string[] } {
  const included: Episode[] = [];
  const excluded: string[] = [];
  const urls = new Set<string>();
  for (const ep of episodes) {
    const extension = ep.audioUrl ? new URL(ep.audioUrl).pathname.toLowerCase() : '';
    const expectedExtensions = ep.audioType === 'audio/mpeg' ? ['.mp3']
      : ep.audioType === 'audio/mp4' ? ['.m4a', '.mp4']
      : ep.audioType === 'audio/aac' ? ['.aac'] : [];
    const reason = !ep.audioUrl ? 'Audio fehlt'
      : !ep.audioType || !ep.audioBytes ? 'Apple-kompatibler Audiotyp oder Dateigröße fehlt'
      : !expectedExtensions.some(ext => extension.endsWith(ext)) ? 'Dateiendung passt nicht zum Apple-kompatiblen Audiotyp'
      : !isValidDate(ep.date) ? 'gültiges Veröffentlichungsdatum fehlt'
      : urls.has(ep.audioUrl) ? 'Audio-URL wird bereits verwendet'
      : '';
    if (reason) {
      excluded.push(`${ep.id}: ${reason}`);
    } else {
      urls.add(ep.audioUrl);
      included.push(ep);
    }
  }
  included.sort((a, b) => b.date.localeCompare(a.date));
  return { included, excluded };
}

export function generateFeed(data: PodcastData): { xml: string; excluded: string[] } {
  const { show } = data;
  const { included, excluded } = feedEpisodes(data.episodes);
  if (!included.length) throw new Error('Der RSS-Feed enthält keine vollständig erfasste Episode.');
  const x = escapeXml;
  const base = show.siteUrl.replace(/\/+$/, '');
  const items = included.map(ep => `    <item>
      <title>${x(ep.title)}</title>
      <description>${x(ep.description)}</description>
      <link>${x(`${base}/episode/${ep.id}`)}</link>
      <guid isPermaLink="false">${x(`sound4friends.de:${ep.id}`)}</guid>
      <pubDate>${new Date(`${ep.date}T00:00:00Z`).toUTCString()}</pubDate>
      <enclosure url="${x(ep.audioUrl)}" length="${ep.audioBytes}" type="${x(ep.audioType || '')}" />
      ${ep.feedImageUrl ? `<itunes:image href="${x(ep.feedImageUrl)}" />\n      ` : ''}<itunes:author>${x(ep.author || show.author)}</itunes:author>
      <itunes:explicit>${(ep.explicit ?? show.explicit) ? 'true' : 'false'}</itunes:explicit>${ep.episodeNumber ? `\n      <itunes:episode>${ep.episodeNumber}</itunes:episode>` : ''}${ep.season ? `\n      <itunes:season>${ep.season}</itunes:season>` : ''}${ep.episodeType ? `\n      <itunes:episodeType>${ep.episodeType}</itunes:episodeType>` : ''}${ep.duration ? `\n      <itunes:duration>${x(ep.duration)}</itunes:duration>` : ''}
    </item>`).join('\n');
  const owner = show.ownerName && show.ownerEmail
    ? `\n    <itunes:owner><itunes:name>${x(show.ownerName)}</itunes:name><itunes:email>${x(show.ownerEmail)}</itunes:email></itunes:owner>` : '';
  return {
    excluded,
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(show.title)}</title>
    <description>${x(show.description)}</description>
    <link>${x(base)}/</link>
    <language>${x(show.language)}</language>
    <atom:link href="${x(base)}/feed.rss" rel="self" type="application/rss+xml" />
    <itunes:author>${x(show.author)}</itunes:author>
    <itunes:category text="${x(show.category)}" />
    <itunes:explicit>${show.explicit ? 'true' : 'false'}</itunes:explicit>
    <itunes:image href="${x(show.imageUrl)}" />${owner}
${items}
  </channel>
</rss>`
  };
}
