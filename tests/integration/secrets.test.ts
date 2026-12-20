import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadConfig } from '../../src/core/config.ts';
import { handleResolve } from '../../src/core/http.ts';
import { getKnowledgeBase } from '../../src/core/knowledge-base/cache.ts';
import { fetchArticles } from '../../src/core/knowledge-base/client.ts';
import { makeFakes, timeoutExtraction, timeoutResolution } from '../fakes/models.ts';

const FAKE_KEY = 'sk-fake-key-for-leak-test-0000';
const FAKE_PATH = 'fake-private-path-for-leak-test';

async function closedPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address() as { port: number };
  await new Promise((r) => server.close(r));
  return port;
}

function assertNoSecrets(text: string, secrets: string[]) {
  for (const s of secrets) assert.ok(!text.includes(s), 'a secret value appeared in the output');
}

test('a missing key gives a message that names the setting and prints no value', () => {
  const url = `http://127.0.0.1/${FAKE_PATH}`;
  let message = '';
  try {
    loadConfig({ KNOWLEDGE_BASE_URL: url });
  } catch (err) {
    message = (err as Error).message;
  }
  assert.match(message, /ANTHROPIC_API_KEY/);
  assertNoSecrets(message, [url, FAKE_PATH]);
});

test('a missing URL gives a message that names the setting and prints no value', () => {
  let message = '';
  try {
    loadConfig({ ANTHROPIC_API_KEY: FAKE_KEY });
  } catch (err) {
    message = (err as Error).message;
  }
  assert.match(message, /KNOWLEDGE_BASE_URL/);
  assertNoSecrets(message, [FAKE_KEY]);
});

test('an invalid TTL message does not print the key or the URL', () => {
  let message = '';
  try {
    loadConfig({
      ANTHROPIC_API_KEY: FAKE_KEY,
      KNOWLEDGE_BASE_URL: `http://127.0.0.1/${FAKE_PATH}`,
      KNOWLEDGE_BASE_TTL_SECONDS: 'abc',
    });
  } catch (err) {
    message = (err as Error).message;
  }
  assert.ok(message.length > 0);
  assertNoSecrets(message, [FAKE_KEY, FAKE_PATH]);
});

test('an unreachable knowledge base error does not contain the URL', async () => {
  const url = `http://127.0.0.1:${await closedPort()}/${FAKE_PATH}`;
  const cacheFile = join(mkdtempSync(join(tmpdir(), 'secrets-')), 'kb.json');
  let message = '';
  try {
    await getKnowledgeBase({ cacheFile, ttlSeconds: 60, fetchArticles: () => fetchArticles(url) });
  } catch (err) {
    message = (err as Error).message;
  }
  assert.ok(message.length > 0);
  assertNoSecrets(message, [url, FAKE_PATH]);
});

test('a knowledge base error status does not contain the URL', async () => {
  const server = createServer((_req, res) => {
    res.statusCode = 500;
    res.end('error');
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address() as { port: number };
  const url = `http://127.0.0.1:${port}/${FAKE_PATH}`;
  let message = '';
  try {
    await fetchArticles(url);
  } catch (err) {
    message = (err as Error).message;
  } finally {
    await new Promise((r) => server.close(r));
  }
  assert.ok(message.length > 0);
  assertNoSecrets(message, [url, FAKE_PATH]);
});

test('every response from the endpoint is free of secret values', async () => {
  const secrets = [FAKE_KEY, FAKE_PATH];
  const ok = makeFakes({ extract: () => timeoutExtraction, resolve: () => timeoutResolution });
  const badModel = makeFakes({ extract: () => ({ nonsense: true }), resolve: () => timeoutResolution });
  const noKb = makeFakes({
    extract: () => timeoutExtraction,
    resolve: () => timeoutResolution,
    knowledgeBase: async () => {
      throw new Error('Could not load the knowledge base and there is no saved copy');
    },
  });
  const ticket = { ticket_info: 'Job copy-orders failed. Error: Deadline Exceeded' };
  for (const [deps, body] of [
    [ok.deps, ticket],
    [ok.deps, {}],
    [badModel.deps, ticket],
    [noKb.deps, ticket],
  ] as const) {
    const res = await handleResolve(body, deps);
    assertNoSecrets(JSON.stringify(res), secrets);
  }
});

test('the served page contains no secret values', async () => {
  const html = await readFile(new URL('../../src/ui/index.html', import.meta.url), 'utf8');
  assertNoSecrets(html, [FAKE_KEY, FAKE_PATH]);
  assert.ok(!/sk-ant-/.test(html));
});
