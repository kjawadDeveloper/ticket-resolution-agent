import type { KnowledgeBaseResult } from '../../src/core/knowledge-base/cache.ts';
import type { ModelCall, ResolveDeps } from '../../src/core/resolve-ticket.ts';
import { fakeArticles } from './articles.ts';

export interface FakeSetup {
  deps: ResolveDeps;
  extractPrompts: ModelCall[];
  resolvePrompts: ModelCall[];
}

export function makeFakes(opts: {
  extract: (call: number) => unknown;
  resolve: (call: number) => unknown;
  knowledgeBase?: () => Promise<KnowledgeBaseResult>;
}): FakeSetup {
  const extractPrompts: ModelCall[] = [];
  const resolvePrompts: ModelCall[] = [];
  const deps: ResolveDeps = {
    knowledgeBase:
      opts.knowledgeBase ??
      (async () => ({
        snapshot: { fetchedAt: '2026-01-01T00:00:00.000Z', articles: fakeArticles },
        stale: false,
      })),
    extract: async (prompt) => {
      extractPrompts.push(prompt);
      return opts.extract(extractPrompts.length);
    },
    resolve: async (prompt) => {
      resolvePrompts.push(prompt);
      return opts.resolve(resolvePrompts.length);
    },
  };
  return { deps, extractPrompts, resolvePrompts };
}

export const timeoutExtraction = {
  job: 'copy-orders',
  environment: 'prod',
  ticketType: 'pipeline-failure',
  finalError: 'Deadline Exceeded',
  problem: 'The copy step timed out.',
};

export const timeoutResolution = {
  summary: 'The copy step timed out waiting for the source.',
  outcome: 'resolved',
  confidence: 'high',
  citations: [{ articleId: 'KB-101', title: 'Flight call times out' }],
  steps: ['Narrow the query window.', 'Rerun the pipeline.'],
  triage: null,
  missingInformation: [],
  knowledgeBaseFetchedAt: 'ignored-by-code',
  knowledgeBaseStale: true,
};
