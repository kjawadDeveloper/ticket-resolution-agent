import { loadConfig } from '../core/config.ts';
import { getKnowledgeBase } from '../core/knowledge-base/cache.ts';
import { fetchArticles } from '../core/knowledge-base/client.ts';
import { embedTexts } from '../core/retrieval/embeddings.ts';
import type { ResolveDeps } from '../core/resolve-ticket.ts';
import { projectPath } from './paths.ts';
import { extract } from './agents/extractor.ts';
import { resolve } from './agents/resolver.ts';

export function buildDeps(): ResolveDeps {
  const config = loadConfig();
  return {
    knowledgeBase: () =>
      getKnowledgeBase({
        cacheFile: projectPath('.cache/knowledge-base.json'),
        ttlSeconds: config.knowledgeBaseTtlSeconds,
        fetchArticles: () => fetchArticles(config.knowledgeBaseUrl),
        embedTexts,
      }),
    extract,
    resolve,
    embedQuery: async (text) => (await embedTexts([text]))[0],
  };
}
