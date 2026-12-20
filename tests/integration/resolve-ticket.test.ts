import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTicket } from '../../src/core/resolve-ticket.ts';
import { fakeArticles } from '../fakes/articles.ts';
import { makeFakes, timeoutExtraction, timeoutResolution } from '../fakes/models.ts';

const clearTicket = 'Job copy-orders failed in prod. Error: Deadline Exceeded while reading the source.';

test('a clear matching error returns resolved with the right citation and steps', async () => {
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const result = await resolveTicket(clearTicket, f.deps);
  assert.equal(result.outcome, 'resolved');
  assert.deepEqual(result.citations.map((c) => c.articleId), ['KB-101']);
  assert.deepEqual(result.steps, fakeArticles[0].resolution_steps);
  assert.equal(result.confidence, 'high');
  const [c] = result.citations;
  assert.equal(c.symptoms, fakeArticles[0].symptoms);
  assert.equal(c.rootCause, fakeArticles[0].root_cause);
  assert.deepEqual(c.resolutionSteps, fakeArticles[0].resolution_steps);
});

test('the result carries the knowledge base fetch time and the stale flag from the cache, not from the model', async () => {
  const f = makeFakes({
    extract: () => timeoutExtraction,
    resolve: () => timeoutResolution,
    knowledgeBase: async () => ({
      snapshot: { fetchedAt: '2026-01-01T00:00:00.000Z', articles: fakeArticles },
      stale: false,
    }),
  });
  const fresh = await resolveTicket(clearTicket, f.deps);
  assert.equal(fresh.knowledgeBaseFetchedAt, '2026-01-01T00:00:00.000Z');
  assert.equal(fresh.knowledgeBaseStale, false);

  const g = makeFakes({
    extract: () => timeoutExtraction,
    resolve: () => timeoutResolution,
    knowledgeBase: async () => ({
      snapshot: { fetchedAt: '2025-12-31T00:00:00.000Z', articles: fakeArticles },
      stale: true,
    }),
  });
  const stale = await resolveTicket(clearTicket, g.deps);
  assert.equal(stale.knowledgeBaseFetchedAt, '2025-12-31T00:00:00.000Z');
  assert.equal(stale.knowledgeBaseStale, true);
});

test('a long nested message chain is matched on its underlying error', async () => {
  const chain = 'Activity failed because an inner activity failed; '.repeat(3) + 'Violation of PRIMARY KEY constraint';
  const ticket = `Job load-customers failed.\n${chain}`;
  const f = makeFakes({
    extract: () => ({ ...timeoutExtraction, finalError: 'Violation of PRIMARY KEY constraint', problem: 'Load hit a duplicate key.' }),
    resolve: () => ({
      ...timeoutResolution,
      citations: [{ articleId: 'KB-102', title: 'Duplicate key on load' }],
      steps: ['Find the duplicate rows.', 'Remove them and rerun.'],
    }),
  });
  const result = await resolveTicket(ticket, f.deps);
  assert.deepEqual(result.citations.map((c) => c.articleId), ['KB-102']);
  assert.match(f.resolvePrompts[0].user, /Duplicate key on load/);
});

test('a ticket with placeholder values still reaches the right article', async () => {
  const ticket = 'Job <JOB_NAME> failed in <ENV>. Error: Deadline Exceeded at {timestamp}';
  const f = makeFakes({ extract: () => ({ ...timeoutExtraction, job: null, environment: 'unknown' }), resolve: () => timeoutResolution });
  const result = await resolveTicket(ticket, f.deps);
  assert.equal(result.outcome, 'resolved');
  assert.match(f.resolvePrompts[0].user, /Flight call times out/);
});

test('a very long ticket and special characters are handled without error', async () => {
  const ticket = `Error: Deadline Exceeded "quoted" <b>tag</b> \`tick\` \\ back\nnew line\t${'filler text '.repeat(20000)}`;
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const result = await resolveTicket(ticket, f.deps);
  assert.equal(result.outcome, 'resolved');
});
