import type { Episode, PodcastMetadata } from '../types';

export const generateRSS = (meta: PodcastMetadata, episodes: Episode[]): string => {
  const year = new Date().getFullYear();
  const baseUrl = meta.siteUrl.replace(/\/$/, '');

  const getAbsoluteUrl = (url: string | undefined): string => {
      if (!url) return '';
      if (url.startsWith('http')) return url;
      // Handle relative paths (e.g. upload/images/...)
      return `${baseUrl}/${url.replace(/^\//, '')}`;
  };

  // RSS 2.0 requires RFC 822 Date format (e.g., Wed, 02 Oct 2002 13:00:00 GMT)
  const formatRFC822 = (dateString: string) => {
      const date = new Date(dateString);
      return date.toUTCString();
  };

  const mainImageUrl = getAbsoluteUrl(meta.imageUrl);
  
  const items = episodes.map(ep => {
    const episodeImageUrl = ep.image ? getAbsoluteUrl(ep.image) : mainImageUrl;
    const audioUrl = getAbsoluteUrl(ep.audioUrl);
    // Ensure we use the safe ISO date string stored in the episode
    const pubDate = ep.publishDate ? formatRFC822(ep.publishDate) : undefined;
    const audioType = /\.wav(?:[?#]|$)/i.test(audioUrl) ? 'audio/x-wav' : 'audio/mpeg';

    return `
    <item>
      <title><![CDATA[${ep.title}]]></title>
      <description><![CDATA[${ep.description}]]></description>
      <link>${baseUrl}/#/episode/${ep.slug}</link>
      <guid isPermaLink="false">${ep.id}</guid>
      <dc:creator><![CDATA[${meta.author}]]></dc:creator>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}
      <enclosure url="${audioUrl}" length="${ep.audioSize ?? 0}" type="${audioType}"/>
      <itunes:summary><![CDATA[${ep.description}]]></itunes:summary>
      <itunes:explicit>${meta.explicit ? 'yes' : 'no'}</itunes:explicit>
      <itunes:duration>${ep.duration}</itunes:duration>
      <itunes:image href="${episodeImageUrl}"/>
      <itunes:episode>${ep.episodeNumber}</itunes:episode>
      ${ep.season != null ? `<itunes:season>${ep.season}</itunes:season>` : ''}
    </item>
  `;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" 
    xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" 
    xmlns:content="http://purl.org/rss/1.0/modules/content/"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${meta.title}</title>
    <link>${meta.siteUrl}</link>
    <atom:link href="${baseUrl}/feed.rss" rel="self" type="application/rss+xml"/>
    <description>${meta.description}</description>
    <language>${meta.language}</language>
    <copyright>Copyright ${year} ${meta.author}</copyright>
    <itunes:author>${meta.author}</itunes:author>
    <itunes:summary>${meta.description}</itunes:summary>
    <itunes:type>episodic</itunes:type>
    <itunes:owner>
      <itunes:name>${meta.author}</itunes:name>
      <itunes:email>contact@sound4friends.de</itunes:email>
    </itunes:owner>
    <itunes:explicit>${meta.explicit ? 'yes' : 'no'}</itunes:explicit>
    <itunes:category text="${meta.category}"/>
    <itunes:image href="${mainImageUrl}"/>
    ${items}
  </channel>
</rss>`;
};