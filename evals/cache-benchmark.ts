import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config.ts';
import { getKnowledgeBase } from '../src/core/knowledge-base/cache.ts';
import { fetchArticles } from '../src/core/knowledge-base/client.ts';
import { embedTexts } from '../src/core/retrieval/embeddings.ts';

const config = loadConfig();
const dir = mkdtempSync(join(tmpdir(), 'kb-bench-'));
const cacheFile = join(dir, 'knowledge-base.json');
let fetches = 0;
let embedCalls = 0;

const load = () =>
  getKnowledgeBase({
    cacheFile,
    ttlSeconds: config.knowledgeBaseTtlSeconds,
    fetchArticles: () => (fetches++, fetchArticles(config.knowledgeBaseUrl)),
    embedTexts: (texts) => (embedCalls++, embedTexts(texts)),
  });

async function timed(label: string) {
  const f0 = fetches;
  const e0 = embedCalls;
  const start = performance.now();
  const kb = await load();
  const ms = Math.round(performance.now() - start);
  console.log(`${label.padEnd(26)} ${String(ms).padStart(6)} ms   fetches=${fetches - f0}   embedding runs=${embedCalls - e0}   articles=${kb.snapshot.articles.length}`);
}

try {
  await timed('cold (no cache file)');
  console.log(`cache file size: ${(statSync(cacheFile).size / 1024).toFixed(0)} KB`);
  await timed('warm (read from disk)');
  await timed('warm again');
  console.log('Model tokens are the same in both cases: the prompt sent to Claude does not depend on this cache.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
