import type { KnowledgeBaseArticle } from '../schemas.ts';

export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}

export function rankByEmbedding(
  queryVector: number[],
  articles: KnowledgeBaseArticle[],
  embeddings: Record<string, number[]>,
): string[] {
  return articles
    .filter((a) => embeddings[a.id])
    .map((a) => ({ id: a.id, score: cosine(queryVector, embeddings[a.id]) }))
    .sort((x, y) => y.score - x.score)
    .map((s) => s.id);
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const { fastembed } = await import('@mastra/fastembed');
  const { embeddings } = await fastembed.small.doEmbed({ values: texts });
  return embeddings;
}
