import { z } from 'zod';
import { KnowledgeBaseArticleSchema, type KnowledgeBaseArticle } from '../schemas.ts';

export async function fetchArticles(url: string): Promise<KnowledgeBaseArticle[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Knowledge base request failed with status ${res.status}`);
  const parsed = z.array(KnowledgeBaseArticleSchema).safeParse(await res.json());
  if (!parsed.success) throw new Error('Knowledge base returned data in an unexpected format');
  if (parsed.data.length === 0) throw new Error('Knowledge base returned no articles');
  return parsed.data;
}
