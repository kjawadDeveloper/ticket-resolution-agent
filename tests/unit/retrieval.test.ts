import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQuery, retrieve, SHORTLIST_SIZE } from '../../src/core/retrieval/retrieve.ts';
import { rankByKeyword } from '../../src/core/retrieval/keyword.ts';
import { fuseRankings } from '../../src/core/retrieval/fusion.ts';
import { fakeArticles } from '../fakes/articles.ts';
import type { ExtractedTicket, KnowledgeBaseArticle } from '../../src/core/schemas.ts';

const extracted = (over: Partial<ExtractedTicket> = {}): ExtractedTicket => ({
  job: null,
  environment: 'unknown',
  ticketType: 'pipeline-failure',
  finalError: null,
  problem: '',
  ...over,
});

const many: KnowledgeBaseArticle[] = Array.from({ length: 8 }, (_, i) => ({
  ...fakeArticles[0],
  id: `KB-${200 + i}`,
  title: `Article ${i} timeout`,
}));

test('query uses finalError and problem together', () => {
  assert.equal(buildQuery(extracted({ finalError: 'E1', problem: 'P1' }), 'whole'), 'E1 P1');
});

test('query falls back to problem, then to the whole ticket', () => {
  assert.equal(buildQuery(extracted({ problem: 'P1' }), 'whole'), 'P1');
  assert.equal(buildQuery(extracted(), 'whole ticket'), 'whole ticket');
});

test('keyword ranking finds an exact error number', () => {
  assert.equal(rankByKeyword('Error 2627 on load', fakeArticles)[0], 'KB-102');
});

test('without embeddings retrieval uses keywords alone', () => {
  const snapshot = { fetchedAt: 'x', articles: fakeArticles };
  const got = retrieve(extracted({ problem: 'Deadline Exceeded' }), 't', snapshot);
  assert.equal(got[0].id, 'KB-101');
});

test('shortlist has at most 4 articles and no duplicates', () => {
  const snapshot = { fetchedAt: 'x', articles: many };
  const vec = [1, 0];
  const embeddings = Object.fromEntries(many.map((a, i) => [a.id, [1, i]]));
  const got = retrieve(extracted({ problem: 'timeout' }), 't', { ...snapshot, embeddings }, vec);
  assert.equal(got.length, SHORTLIST_SIZE);
  assert.equal(new Set(got.map((a) => a.id)).size, got.length);
});

test('fusion favours articles ranked well by both lists', () => {
  assert.equal(fuseRankings([['a', 'b', 'c'], ['b', 'a', 'c']]).at(-1), 'c');
  assert.equal(fuseRankings([['a', 'b'], ['b', 'c']])[0], 'b');
});

test('shortlist size can be raised for the evaluation baseline', () => {
  const snapshot = { fetchedAt: 'x', articles: many };
  const got = retrieve(extracted({ problem: 'timeout' }), 't', snapshot, undefined, many.length);
  assert.equal(got.length, many.length);
});

test('the top 2 keyword matches stay in the shortlist even when embeddings rank them low', () => {
  const target = { ...fakeArticles[0], id: 'KB-900', title: 'Landing endpoint unavailable', symptoms: 'landing', error_signatures: [], root_cause: 'landing', tags: [] };
  const others = many.map((a) => ({ ...a, symptoms: 'nothing', error_signatures: [], root_cause: 'nothing', tags: [], category: 'x' }));
  const articles = [...others, target];
  const embeddings = Object.fromEntries(others.map((a, i) => [a.id, [1, i]]));
  embeddings['KB-900'] = [0, 1];
  const got = retrieve(extracted({ problem: 'landing' }), 't', { fetchedAt: 'x', articles, embeddings }, [1, 0]);
  assert.ok(got.some((a) => a.id === 'KB-900'));
  assert.equal(got.length, SHORTLIST_SIZE);
});

test('articles with no keyword match are not protected', () => {
  const snapshot = { fetchedAt: 'x', articles: many, embeddings: Object.fromEntries(many.map((a, i) => [a.id, [1, i]])) };
  const got = retrieve(extracted({ problem: 'zzzz' }), 't', snapshot, [1, 0]);
  assert.deepEqual(got.map((a) => a.id), ['KB-200', 'KB-201', 'KB-202', 'KB-203']);
});
