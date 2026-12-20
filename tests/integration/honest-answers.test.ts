import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTicket } from '../../src/core/resolve-ticket.ts';
import { makeFakes, timeoutExtraction } from '../fakes/models.ts';

const noFix = {
  summary: 'No article covers an expired secret.',
  outcome: 'no-known-fix',
  confidence: 'low',
  citations: [],
  steps: [],
  triage: 'Not from the knowledge base: check the secret expiry in the vault and escalate to the owner.',
  missingInformation: [],
  knowledgeBaseFetchedAt: 'x',
  knowledgeBaseStale: false,
};

test('a ticket with no matching article returns no-known-fix with a triage note and nothing cited', async () => {
  const f = makeFakes({
    extract: () => ({ ...timeoutExtraction, finalError: 'SecretNotAccessible', problem: 'The secret has expired.' }),
    resolve: () => noFix,
  });
  const r = await resolveTicket('Job x failed. Error: SecretNotAccessible', f.deps);
  assert.equal(r.outcome, 'no-known-fix');
  assert.deepEqual(r.citations, []);
  assert.deepEqual(r.steps, []);
  assert.match(r.triage ?? '', /Not from the knowledge base/);
});

test('a no-known-fix answer that cites an article or gives steps is rejected', async () => {
  for (const bad of [
    { ...noFix, citations: [{ articleId: 'KB-101', title: 't' }] },
    { ...noFix, steps: ['Do something.'] },
    { ...noFix, triage: null },
  ]) {
    const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => bad });
    await assert.rejects(resolveTicket('Error: Deadline Exceeded', f.deps));
  }
});

test('a nearly empty ticket returns low confidence and lists the missing information', async () => {
  const f = makeFakes({
    extract: () => ({ job: null, environment: 'unknown', ticketType: 'other', finalError: null, problem: 'The ticket gives no detail.' }),
    resolve: () => ({ ...noFix, triage: 'Not from the knowledge base: ask the reporter for details.', missingInformation: ['Error message', 'Job name'] }),
  });
  const r = await resolveTicket('InternalServerError', f.deps);
  assert.equal(r.confidence, 'low');
  assert.deepEqual(r.missingInformation, ['Error message', 'Job name']);
});
