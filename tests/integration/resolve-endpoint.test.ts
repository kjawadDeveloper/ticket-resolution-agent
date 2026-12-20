import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleResolve } from '../../src/core/http.ts';
import { FinalResultSchema } from '../../src/core/schemas.ts';
import { makeFakes, timeoutExtraction, timeoutResolution } from '../fakes/models.ts';

const ticket = 'Job copy-orders failed. Error: Deadline Exceeded';

test('200 with a valid FinalResult', async () => {
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const res = await handleResolve({ ticket_info: ticket }, f.deps);
  assert.equal(res.status, 200);
  const parsed = FinalResultSchema.safeParse(res.body);
  assert.ok(parsed.success);
  assert.equal(typeof parsed.data.citations[0].rootCause, 'string');
});

test('400 for a missing, empty or non-string ticket_info', async () => {
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  for (const body of [{}, { ticket_info: '' }, { ticket_info: '   ' }, { ticket_info: 42 }, null, 'text']) {
    const res = await handleResolve(body, f.deps);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(typeof (res.body as { error: string }).error, 'string');
  }
  assert.equal(f.extractPrompts.length, 0);
});

test('422 when the model output fails validation twice', async () => {
  const f = makeFakes({ extract: () => ({ nonsense: true }), resolve: () => timeoutResolution });
  const res = await handleResolve({ ticket_info: ticket }, f.deps);
  assert.equal(res.status, 422);
  assert.equal(f.extractPrompts.length, 2, 'one retry, then give up');
});

test('422 when the resolver cites an article that does not exist', async () => {
  const f = makeFakes({
    extract: () => timeoutExtraction,
    resolve: () => ({ ...timeoutResolution, citations: [{ articleId: 'KB-999', title: 'Made up' }] }),
  });
  const res = await handleResolve({ ticket_info: ticket }, f.deps);
  assert.equal(res.status, 422);
});

test('502 when the knowledge base is unreachable and there is no saved copy', async () => {
  const f = makeFakes({
    extract: () => timeoutExtraction,
    resolve: () => timeoutResolution,
    knowledgeBase: async () => {
      throw new Error('Could not load the knowledge base and there is no saved copy');
    },
  });
  const res = await handleResolve({ ticket_info: ticket }, f.deps);
  assert.equal(res.status, 502);
});
