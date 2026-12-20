import { createScorer } from '@mastra/core/evals';
import type { ExpectedAnswer } from './types.ts';

interface Output {
  outcome: string;
  citations: { articleId: string }[];
}

const out = (run: { output: unknown }) => run.output as Output | undefined;
const cited = (run: { output: unknown }) => out(run)?.citations.map((c) => c.articleId) ?? [];
const expected = (run: { groundTruth?: unknown }) => run.groundTruth as ExpectedAnswer;

export function buildScorers(knownArticleIds: Set<string>) {
  const outcomeCorrect = createScorer({
    id: 'outcome-correct',
    description: 'The outcome matches the expected outcome (including no-known-fix when nothing covers the ticket).',
    type: 'agent',
  }).generateScore(({ run }) => (out(run)?.outcome === expected(run).expectedOutcome ? 1 : 0));

  const articleCited = createScorer({
    id: 'expected-article-cited',
    description: 'Every expected article is cited. Scores 1 when no article is expected and none is cited.',
    type: 'agent',
  }).generateScore(({ run }) => {
    if (!out(run)) return 0;
    const want = expected(run).expectedArticles;
    const got = cited(run);
    return want.length === 0 ? (got.length === 0 ? 1 : 0) : want.every((id) => got.includes(id)) ? 1 : 0;
  });

  const noInventedCitation = createScorer({
    id: 'no-invented-citation',
    description: 'Every cited article ID exists in the knowledge base.',
    type: 'agent',
  }).generateScore(({ run }) => (cited(run).every((id) => knownArticleIds.has(id)) ? 1 : 0));

  return [outcomeCorrect, articleCited, noInventedCitation];
}
