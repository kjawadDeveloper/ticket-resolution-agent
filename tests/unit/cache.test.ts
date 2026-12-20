import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getKnowledgeBase } from '../../src/core/knowledge-base/cache.ts';
import { fakeArticles } from '../fakes/articles.ts';

const file = () => join(mkdtempSync(join(tmpdir(), 'kb-')), 'kb.json');

test('a corrupt cache file is ignored and the articles are fetched', async () => {
  const cacheFile = file();
  writeFileSync(cacheFile, '{not json');
  const r = await getKnowledgeBase({ cacheFile, ttlSeconds: 60, fetchArticles: async () => fakeArticles });
  assert.equal(r.stale, false);
  assert.equal(r.snapshot.articles.length, fakeArticles.length);
});

test('a saved copy with no articles is not used', async () => {
  const cacheFile = file();
  writeFileSync(cacheFile, JSON.stringify({ fetchedAt: new Date().toISOString(), articles: [] }));
  let calls = 0;
  await getKnowledgeBase({ cacheFile, ttlSeconds: 60, fetchArticles: async () => (calls++, fakeArticles) });
  assert.equal(calls, 1);
});

test('an empty list from the fetch does not replace a saved copy', async () => {
  const cacheFile = file();
  await getKnowledgeBase({ cacheFile, ttlSeconds: 0, fetchArticles: async () => fakeArticles });
  const { fetchArticles } = await import('../../src/core/knowledge-base/client.ts');
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response('[]')) as typeof fetch;
  try {
    const r = await getKnowledgeBase({ cacheFile, ttlSeconds: 0, fetchArticles: () => fetchArticles('http://x.invalid') });
    assert.equal(r.stale, true);
    assert.equal(r.snapshot.articles.length, fakeArticles.length);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('embeddings are computed on refresh, saved, and reused within the TTL', async () => {
  const s = { cacheFile: file(), fetchArticles: async () => fakeArticles };
  let embedCalls = 0;
  const embedTexts = async (texts: string[]) => (embedCalls++, texts.map(() => [1, 0]));
  const opts = { cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles, embedTexts };
  const a = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:00Z') });
  const b = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:10Z') });
  assert.equal(embedCalls, 1);
  assert.deepEqual(Object.keys(a.snapshot.embeddings!).sort(), fakeArticles.map((x) => x.id).sort());
  assert.deepEqual(b.snapshot.embeddings, a.snapshot.embeddings);
});

test('if embedding fails the snapshot is still saved without embeddings', async () => {
  const s = { cacheFile: file(), fetchArticles: async () => fakeArticles };
  const embedTexts = async () => {
    throw new Error('model unavailable');
  };
  const r = await getKnowledgeBase({ cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles, embedTexts });
  assert.equal(r.snapshot.embeddings, undefined);
  assert.equal(r.snapshot.articles.length, fakeArticles.length);
});
