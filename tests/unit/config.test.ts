import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfig } from '../../src/core/config.ts';

const base = { ANTHROPIC_API_KEY: 'k', KNOWLEDGE_BASE_URL: 'http://kb' };

test('config uses defaults for optional settings', () => {
  const config = loadConfig(base);
  assert.equal(config.knowledgeBaseTtlSeconds, 3600);
  assert.equal(config.extractModel, 'anthropic/claude-haiku-5-5');
  assert.equal(config.resolveModel, 'anthropic/claude-sonnet-5-5');
});

test('config names every missing required setting', () => {
  assert.throws(() => loadConfig({}), /ANTHROPIC_API_KEY, KNOWLEDGE_BASE_URL/);
});

test('config accepts a TTL of 0 and rejects negative or non-numeric values', () => {
  assert.equal(loadConfig({ ...base, KNOWLEDGE_BASE_TTL_SECONDS: '0' }).knowledgeBaseTtlSeconds, 0);
  assert.throws(() => loadConfig({ ...base, KNOWLEDGE_BASE_TTL_SECONDS: '-1' }), /TTL_SECONDS/);
  assert.throws(() => loadConfig({ ...base, KNOWLEDGE_BASE_TTL_SECONDS: 'abc' }), /TTL_SECONDS/);
});
