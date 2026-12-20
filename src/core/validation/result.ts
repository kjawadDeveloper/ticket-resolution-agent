import { ResolutionResultSchema, type CitedArticle, type FinalResult, type KnowledgeBaseArticle } from '../schemas.ts';

function citedArticle(a: KnowledgeBaseArticle): CitedArticle {
  return {
    articleId: a.id,
    title: a.title,
    category: a.category,
    lastUpdated: a.last_updated,
    symptoms: a.symptoms,
    errorSignatures: a.error_signatures,
    rootCause: a.root_cause,
    resolutionSteps: a.resolution_steps,
    tags: a.tags,
  };
}

export function verifyResult(raw: unknown, articles: KnowledgeBaseArticle[]): FinalResult {
  const parsed = ResolutionResultSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('Resolution does not match the expected shape');
  }
  const result = parsed.data;
  const byId = new Map(articles.map((a) => [a.id, a]));
  for (const c of result.citations) {
    if (!byId.has(c.articleId)) {
      throw new Error('Resolution cites an article that is not in the knowledge base');
    }
  }
  if (result.outcome === 'resolved' && result.citations.length === 0) {
    throw new Error('A resolved outcome needs at least one citation');
  }
  if (result.outcome === 'no-known-fix') {
    if (result.citations.length > 0 || result.steps.length > 0) {
      throw new Error('A no-known-fix outcome must not have citations or steps');
    }
    if (!result.triage) {
      throw new Error('A no-known-fix outcome needs a triage note');
    }
  }
  const ids = [...new Set(result.citations.map((c) => c.articleId))];
  return { ...result, citations: ids.map((id) => citedArticle(byId.get(id)!)) };
}
