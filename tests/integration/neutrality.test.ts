import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// The patterns are built from fragments so that this file does not contain the names it forbids.
const forbidden: Record<string, RegExp> = {
  'the name of the company that supplied the tickets': new RegExp(`\\b(${['all', 'your', 'bi'].join('\\s*')}|${['ay', 'bi'].join('')})\\b`, 'i'),
  'the host or the id of the real knowledge base address': new RegExp(`${['mock', 'api'].join('')}|${['6b17', 'dc06'].join('')}`, 'i'),
  'where the task came from': new RegExp(`${['take', 'home'].join('[- ]')}|${['senior', 'ai', 'engineer'].join('[ -]')}`, 'i'),
};

const root = new URL('../../', import.meta.url);

function repoFiles(): string[] {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
  return out
    .split('\n')
    .filter(Boolean)
    .filter((f) => !f.startsWith('node_modules/') && !f.startsWith('.opencode/') && !f.startsWith('docs/demo/') && f !== 'package-lock.json');
}

test('no file in the repository names the ticket supplier, the real knowledge base address or the task origin', () => {
  const files = repoFiles();
  assert.ok(files.length > 50, 'expected to scan the whole repository');
  const found: string[] = [];
  for (const file of files) {
    const text = readFileSync(new URL(file, root), 'utf8');
    for (const [what, pattern] of Object.entries(forbidden)) {
      if (pattern.test(text)) found.push(`${file}: ${what}`);
    }
  }
  assert.deepEqual(found, []);
});

test('the example settings file holds only a placeholder knowledge base address', () => {
  const text = readFileSync(new URL('.env.example', root), 'utf8');
  const line = text.split('\n').find((l) => l.startsWith('KNOWLEDGE_BASE_URL='));
  assert.ok(line, 'KNOWLEDGE_BASE_URL is missing from .env.example');
  assert.match(line, /^KNOWLEDGE_BASE_URL=https:\/\/example\.invalid\//);
});
