import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadTicketsFile } from '../../src/core/batch.ts';

function write(text: string): string {
  const p = join(mkdtempSync(join(tmpdir(), 'tickets-')), 't.json');
  writeFileSync(p, text);
  return p;
}

test('loads an array of tickets', () => {
  assert.equal(loadTicketsFile(write('[{"ticket_info":"a"}]')).length, 1);
});

test('a missing file gives a clear error', () => {
  assert.throws(() => loadTicketsFile('/no/such/file.json'), /Cannot read/);
});

test('invalid JSON or a non-array gives a clear error', () => {
  assert.throws(() => loadTicketsFile(write('{')), /not valid JSON/);
  assert.throws(() => loadTicketsFile(write('{"a":1}')), /array/);
});
