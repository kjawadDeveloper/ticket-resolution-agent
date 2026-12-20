import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

test('npm test runs only files under tests/', () => {
  assert.match(pkg.scripts.test, /tests\//);
  assert.doesNotMatch(pkg.scripts.test, /evals/);
});

test('the evaluation is a separate command', () => {
  assert.match(pkg.scripts.eval, /evals\/run\.ts/);
});

test('no test file imports the evaluation code', () => {
  for (const dir of ['tests/integration', 'tests/unit']) {
    for (const f of readdirSync(dir)) {
      const text = readFileSync(`${dir}/${f}`, 'utf8');
      if (f === 'eval-isolation.test.ts') continue;
      assert.doesNotMatch(text, /evals\//, f);
    }
  }
});
