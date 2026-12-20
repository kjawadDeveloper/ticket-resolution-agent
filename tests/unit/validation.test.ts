import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateExtraction } from '../../src/core/validation/extraction.ts';
import { verifyResult } from '../../src/core/validation/result.ts';
import { fakeArticles } from '../fakes/articles.ts';

const good = { job: 'j', environment: 'prod', ticketType: 'pipeline-failure', finalError: 'Deadline  Exceeded', problem: 'p' };
const result = {
  summary: 's',
  outcome: 'resolved',
  confidence: 'high',
  citations: [{ articleId: 'KB-101', title: 'wrong title' }],
  steps: ['a'],
  triage: null,
  missingInformation: [],
  knowledgeBaseFetchedAt: 'x',
  knowledgeBaseStale: false,
};

test('extraction accepts an error that appears in the ticket, ignoring whitespace', () => {
  assert.equal(validateExtraction('Failed: Deadline\nExceeded here', good).job, 'j');
});

test('extraction rejects an error that is not in the ticket', () => {
  assert.throws(() => validateExtraction('nothing here', good));
});

test('extraction rejects values outside the fixed lists and bad shapes', () => {
  assert.throws(() => validateExtraction('Deadline Exceeded', { ...good, environment: 'dev' }));
  assert.throws(() => validateExtraction('x', { job: 1 }));
});

test('extraction allows a null error', () => {
  assert.equal(validateExtraction('x', { ...good, finalError: null }).finalError, null);
});

test('result citations get the real titles', () => {
  assert.equal(verifyResult(result, fakeArticles).citations[0].title, 'Flight call times out');
});

test('result rejects a citation outside the shortlist', () => {
  assert.throws(() => verifyResult({ ...result, citations: [{ articleId: 'KB-999', title: 't' }] }, fakeArticles));
});

test('a resolved result without citations is rejected', () => {
  assert.throws(() => verifyResult({ ...result, citations: [] }, fakeArticles));
});

test('verifyResult copies the full article into each citation', () => {
  const [c] = verifyResult(result, fakeArticles).citations;
  const a = fakeArticles[0];
  assert.deepEqual(c, {
    articleId: a.id,
    title: a.title,
    category: a.category,
    lastUpdated: a.last_updated,
    symptoms: a.symptoms,
    errorSignatures: a.error_signatures,
    rootCause: a.root_cause,
    resolutionSteps: a.resolution_steps,
    tags: a.tags,
  });
});

test('verifyResult keeps one copy of a duplicate citation', () => {
  const twice = { ...result, citations: [{ articleId: 'KB-101', title: 'a' }, { articleId: 'KB-101', title: 'b' }] };
  assert.equal(verifyResult(twice, fakeArticles).citations.length, 1);
});

test('verifyResult never uses article text the model wrote', () => {
  const sneaky = { ...result, citations: [{ articleId: 'KB-101', title: 't', symptoms: 'made up', rootCause: 'made up' }] };
  const [c] = verifyResult(sneaky, fakeArticles).citations;
  assert.equal(c.symptoms, fakeArticles[0].symptoms);
  assert.equal(c.rootCause, fakeArticles[0].root_cause);
});
