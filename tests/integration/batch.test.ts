import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runBatch } from '../../src/core/batch.ts';
import { makeFakes, timeoutExtraction, timeoutResolution } from '../fakes/models.ts';

const good = { ticket_info: 'Job copy-orders failed. Error: Deadline Exceeded' };

test('a file of tickets gives one entry per ticket, in order', async () => {
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const out = await runBatch([good, good], f.deps);
  assert.equal(out.length, 2);
  assert.equal(out[0].index, 0);
  assert.equal(out[1].index, 1);
  assert.equal(out[0].result?.outcome, 'resolved');
});

test('an empty or malformed ticket is reported and the rest still run', async () => {
  const f = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const out = await runBatch([{ ticket_info: '   ' }, { nope: 1 }, good], f.deps);
  assert.equal(out.length, 3);
  assert.ok(out[0].error);
  assert.ok(out[1].error);
  assert.equal(out[2].result?.outcome, 'resolved');
});

test('a model failure on one ticket does not stop the others', async () => {
  let n = 0;
  const f = makeFakes({
    extract: () => {
      n++;
      return n <= 2 ? { bad: true } : timeoutExtraction;
    },
    resolve: () => timeoutResolution,
  });
  const out = await runBatch([good, good], f.deps);
  assert.ok(out[0].error);
  assert.equal(out[1].result?.outcome, 'resolved');
});
