import { once } from 'node:events';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../server';

test('server exposes the feed, redirects the legacy URL and rejects RSS writes', async t => {
  const server = (await createApp({ production: true })).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const feed = await fetch(`${base}/feed.rss`);
  assert.equal(feed.status, 200);
  assert.match(feed.headers.get('content-type') || '', /application\/rss\+xml/);
  assert.match(await feed.text(), /<enclosure /);

  const legacy = await fetch(`${base}/rss/feed.rss`, { redirect: 'manual' });
  assert.equal(legacy.status, 301);
  assert.equal(legacy.headers.get('location'), '/feed.rss');
  assert.equal((await fetch(`${base}/api/save-rss`, { method: 'POST' })).status, 404);
  assert.equal((await fetch(`${base}/episode/not-found`)).status, 404);
});
