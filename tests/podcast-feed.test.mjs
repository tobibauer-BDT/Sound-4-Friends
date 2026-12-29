import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EPISODES, PODCAST_META } from '../utils/constants.ts';
import { generateRSS } from '../utils/rssGenerator.ts';
import { generateSitemap } from '../utils/fileGenerators.ts';

test('Folgen ohne Veröffentlichungsdatum erzeugen kein erfundenes Feed-Datum', () => {
  const rss = generateRSS(PODCAST_META, EPISODES);
  const items = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(match => match[1]);

  assert.equal(items.length, 4);
  assert.doesNotMatch(items[0], /<pubDate>/);
  assert.doesNotMatch(items[1], /<pubDate>/);
  assert.match(items[2], /<pubDate>Fri, 23 May 2025 10:00:00 GMT<\/pubDate>/);
  assert.match(items[3], /<pubDate>Sat, 09 Dec 2023 10:00:00 GMT<\/pubDate>/);
  assert.doesNotMatch(rss, /Invalid Date|<itunes:season>undefined<\/itunes:season>/);
});

test('Enclosures enthalten den passenden Medientyp und die Dateigröße', () => {
  const rss = generateRSS(PODCAST_META, EPISODES);
  assert.match(rss, /29_Tobi_Bauer_-_Geburtstag_Stelli_Privat\.wav" length="2815318444" type="audio\/x-wav"/);
  assert.match(rss, /28_Tobi_vern%C3%BCnftig_b2b_FBN_der_ko_wenner_will\.wav" length="201637888" type="audio\/x-wav"/);
  assert.match(rss, /27_Tobi-Bauer_Sound_4_Friends_2025-05-23\.mp3" length="377065064" type="audio\/mpeg"/);
});

test('Der generierte Feed verweist auf feed.rss', () => {
  const rss = generateRSS(PODCAST_META, EPISODES);
  assert.match(rss, /<atom:link href="https:\/\/sound4friends\.de\/feed\.rss" rel="self" type="application\/rss\+xml"\/>/);
});

test('Sitemap erfindet kein Änderungsdatum für Folgen ohne Datum', () => {
  const sitemap = generateSitemap(PODCAST_META, EPISODES);
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
  const episode29 = entries.find(entry => entry.includes('/episode/sound4friends-podcast-029'));
  const episode27 = entries.find(entry => entry.includes('/episode/sound4friends-podcast-027'));
  assert.ok(episode29);
  assert.doesNotMatch(episode29, /<lastmod>/);
  assert.match(episode27, /<lastmod>2025-05-23<\/lastmod>/);
});
