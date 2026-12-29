import { test } from 'node:test';
import assert from 'node:assert/strict';
import { legacyHashPath } from '../utils/routing.ts';

test('Alte Hash-Routen werden einschließlich Suche und Abschnitt übernommen', () => {
  assert.equal(legacyHashPath('#/admin/episodes?sort=new#details', 'https://sound4friends.de'), '/admin/episodes?sort=new#details');
  assert.equal(legacyHashPath('#/episode/test', 'https://sound4friends.de'), '/episode/test');
});

test('Abschnittsanker und externe Weiterleitungen werden nicht als alte Route behandelt', () => {
  assert.equal(legacyHashPath('#alle-folgen', 'https://sound4friends.de'), null);
  assert.equal(legacyHashPath('#//example.org/path', 'https://sound4friends.de'), null);
  assert.equal(legacyHashPath('#/\\example.org/path', 'https://sound4friends.de'), null);
  assert.equal(legacyHashPath('#/..//example.org/path', 'https://sound4friends.de'), null);
});
