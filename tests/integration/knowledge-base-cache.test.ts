import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getKnowledgeBase } from '../../src/core/knowledge-base/cache.ts';
import { fakeArticles } from '../fakes/articles.ts';

function setup() {
  const cacheFile = join(mkdtempSync(join(tmpdir(), 'kb-')), 'kb.json');
  let calls = 0;
  let fail = false;
  const fetchArticles = async () => {
    calls++;
    if (fail) throw new Error('network down');
    return fakeArticles;
  };
  return { cacheFile, fetchArticles, calls: () => calls, setFail: (v: boolean) => (fail = v) };
}

test('first call fetches, second call within the TTL does not', async () => {
  const s = setup();
  const opts = { cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles };
  const a = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:00Z') });
  const b = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:30Z') });
  assert.equal(s.calls(), 1);
  assert.equal(a.stale, false);
  assert.equal(b.snapshot.fetchedAt, '2026-01-01T00:00:00.000Z');
  assert.equal(b.snapshot.articles.length, fakeArticles.length);
});

test('a call after the TTL fetches again', async () => {
  const s = setup();
  const opts = { cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles };
  await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:00Z') });
  const b = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:02:00Z') });
  assert.equal(s.calls(), 2);
  assert.equal(b.snapshot.fetchedAt, '2026-01-01T00:02:00.000Z');
});

test('a failed refresh with a saved copy returns the saved copy flagged stale', async () => {
  const s = setup();
  const opts = { cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles };
  await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T00:00:00Z') });
  s.setFail(true);
  const b = await getKnowledgeBase({ ...opts, now: () => new Date('2026-01-01T01:00:00Z') });
  assert.equal(b.stale, true);
  assert.equal(b.snapshot.fetchedAt, '2026-01-01T00:00:00.000Z');
});

test('a failed fetch with no saved copy gives a clear error', async () => {
  const s = setup();
  s.setFail(true);
  await assert.rejects(
    getKnowledgeBase({ cacheFile: s.cacheFile, ttlSeconds: 60, fetchArticles: s.fetchArticles }),
    /knowledge base/i,
  );
});
