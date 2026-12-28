import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { feedEpisodes, generateFeed, validatePodcastData, type PodcastData } from '../server/podcast';
import { renderOgCard } from '../server/og-image';
import sharp from 'sharp';
import { renderPage, renderSitemap } from '../server/seo';

const data: PodcastData = {
  show: {
    title: 'Sound & Friends',
    description: 'Musik <live>',
    siteUrl: 'https://sound4friends.de',
    imageUrl: 'https://example.com/cover.jpg',
    language: 'de',
    author: 'Sound4Friends',
    category: 'Music',
    explicit: false
  },
  episodes: [{
    id: 'ep-1',
    title: 'Folge "eins" & mehr',
    description: 'Beats & Bass',
    audioUrl: 'https://example.com/audio.mp3?first=1&second=2',
    imageUrl: 'https://example.com/episode.jpg',
    date: '2025-05-23',
    duration: '01:00',
    episodeNumber: 1,
    audioBytes: 12345,
    audioType: 'audio/mpeg'
  }]
};

test('feed escapes XML and emits actual enclosure metadata and stable GUID', () => {
  const { xml, excluded } = generateFeed(data);
  assert.deepEqual(excluded, []);
  assert.match(xml, /<title>Sound &amp; Friends<\/title>/);
  assert.match(xml, /Folge &quot;eins&quot; &amp; mehr/);
  assert.match(xml, /audio\.mp3\?first=1&amp;second=2" length="12345" type="audio\/mpeg"/);
  assert.match(xml, /<guid isPermaLink="false">sound4friends\.de:ep-1<\/guid>/);
  assert.match(xml, /<pubDate>Fri, 23 May 2025 00:00:00 GMT<\/pubDate>/);
  assert.doesNotMatch(xml, /<itunes:image href="https:\/\/example.com\/episode.jpg"/);
  const withArtwork = generateFeed({ ...data, episodes: [{ ...data.episodes[0], feedImageUrl: 'https://example.com/feed.jpg' }] });
  assert.match(withArtwork.xml, /<itunes:image href="https:\/\/example.com\/feed.jpg" \/>/);
});

test('configured root domain is canonical without changing existing feed GUIDs', async () => {
  const configured: unknown = JSON.parse(await readFile(new URL('../data/podcast.json', import.meta.url), 'utf8'));
  validatePodcastData(configured);
  const html = renderPage('<html><head><title>Old</title></head><body><div id="root"></div></body></html>', configured, configured.episodes.find(ep => ep.id === 'ep-027'));
  const feed = generateFeed(configured).xml;

  assert.match(html, /rel="canonical" href="https:\/\/sound4friends\.de\/episode\/ep-027"/);
  assert.match(html, /property="og:image" content="https:\/\/sound4friends\.de\/og\/episode\/ep-027\.jpg"/);
  assert.match(renderSitemap(configured), /<loc>https:\/\/sound4friends\.de\/episode\/ep-027<\/loc>/);
  assert.match(feed, /href="https:\/\/sound4friends\.de\/feed\.rss"/);
  assert.match(feed, /<guid isPermaLink="false">sound4friends\.de:ep-027<\/guid>/);
  assert.match(feed, /<guid isPermaLink="false">sound4friends\.de:ep-026<\/guid>/);
});

test('local upload covers use the serving origin without changing structured metadata', () => {
  const local = { ...data, show: { ...data.show, imageUrl: 'https://sound4friends.de/Uploads/images/cover.jpg?size=1' } };
  const html = renderPage('<html><head><title>Old</title></head><body><div id="root"></div></body></html>', local);
  assert.match(html, /<img src="\/Uploads\/images\/cover\.jpg\?size=1"/);
  assert.match(html, /"image":"https:\/\/sound4friends\.de\/Uploads\/images\/cover\.jpg\?size=1"/);
});

test('feed excludes incomplete, mismatched and duplicate media without hiding reasons', () => {
  const first = data.episodes[0];
  const result = feedEpisodes([
    first,
    { ...first, id: 'duplicate' },
    { ...first, id: 'wav', audioUrl: 'https://example.com/file.wav' },
    { ...first, id: 'missing', audioUrl: '' },
    { ...first, id: 'invalid-date', audioUrl: 'https://example.com/other.mp3', date: '2025-02-30' }
  ]);
  assert.equal(result.included.length, 1);
  assert.equal(result.excluded.length, 4);
  assert.match(result.excluded.join(' '), /duplicate.*wav.*missing.*invalid-date/);
  assert.throws(() => generateFeed({ ...data, episodes: [] }), /keine vollständig erfasste Episode/);
});

test('validation rejects duplicate ids and invalid data', () => {
  assert.throws(() => validatePodcastData({ ...data, episodes: [data.episodes[0], data.episodes[0]] }), /doppelte Episoden-ID/);
  assert.throws(() => validatePodcastData({ ...data, episodes: [{ ...data.episodes[0], audioBytes: 0 }] }), /Dateigröße/);
  assert.throws(() => validatePodcastData({ ...data, episodes: [{ ...data.episodes[0], date: '2025-02-30' }] }), /Veröffentlichungsdatum/);
  assert.throws(() => validatePodcastData({ ...data, episodes: [{ ...data.episodes[0], duration: '01:99' }] }), /Dauer/);
});

test('rendered episode HTML and sitemap expose canonical URLs and safe metadata', () => {
  const episode = { ...data.episodes[0], description: '</script><script>alert(1)</script>' };
  const html = renderPage('<html><head><title>Old</title></head><body><div id="root"></div></body></html>', data, episode);
  assert.match(html, /href="https:\/\/sound4friends\.de\/episode\/ep-1"/);
  assert.match(html, /property="og:image" content="https:\/\/sound4friends\.de\/og\/episode\/ep-1\.jpg"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /property="og:image:type" content="image\/jpeg"/);
  assert.match(html, /property="og:site_name" content="Sound &amp; Friends"/);
  assert.match(html, /property="og:locale" content="de_DE"/);
  assert.match(html, /name="twitter:image:alt"/);
  assert.match(html, /<img src="https:\/\/example.com\/episode\.jpg"/);
  assert.doesNotMatch(html, /property="og:image" content="https:\/\/example.com\/episode\.jpg"/);
  assert.match(html, /<h1>Folge &quot;eins&quot; &amp; mehr<\/h1>/);
  assert.match(html, /\\u003c\/script>/);
  assert.doesNotMatch(html, /<\/script><script>alert/);
  assert.match(renderSitemap(data), /https:\/\/sound4friends\.de\/episode\/ep-1/);
  const home = renderPage('<html><head><title>Old</title></head><body><div id="root"></div></body></html>', data);
  assert.match(home, /property="og:image" content="https:\/\/sound4friends\.de\/og\/home\.jpg"/);
  assert.match(home, /<img src="https:\/\/example.com\/cover\.jpg"/);
});

test('social description is one line and capped for link previews', () => {
  const episode = { ...data.episodes[0], description: `Zeile eins\nZeile zwei ${'x'.repeat(220)} <end>` };
  const html = renderPage('<html><head><title>Old</title></head><body><div id="root"></div></body></html>', data, episode);
  assert.match(html, /property="og:description" content="Zeile eins Zeile zwei x+/);
  assert.match(html, /property="og:description" content="[^"]*…"/);
  assert.doesNotMatch(html, /property="og:description" content="[^"]*<end>/);
  assert.match(html, /Zeile eins\\nZeile zwei/);
});

test('open graph card is a 1200x630 jpeg with and without a cover', async () => {
  const cover = await sharp({ create: { width: 40, height: 80, channels: 3, background: '#428CC7' } }).jpeg().toBuffer();
  const withCover = await renderOgCard({ kicker: 'Sound & Friends', title: 'Folge "eins" & mehr', cover });
  const withoutCover = await renderOgCard({ kicker: 'Sound & Friends', title: 'Nur Text', cover: Buffer.from('kein bild') });
  for (const jpeg of [withCover, withoutCover]) {
    assert.equal(jpeg.subarray(0, 3).toString('hex'), 'ffd8ff');
    const meta = await sharp(jpeg).metadata();
    assert.equal(meta.width, 1200);
    assert.equal(meta.height, 630);
    assert.equal(meta.format, 'jpeg');
    assert.ok(jpeg.length <= 300_000);
  }
});
