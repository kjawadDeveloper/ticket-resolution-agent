import type { KnowledgeBaseArticle } from '../schemas.ts';

const K1 = 1.5;
const B = 0.75;

export function tokenise(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function articleText(a: KnowledgeBaseArticle): string {
  return [a.title, a.category, a.symptoms, ...a.error_signatures, a.root_cause, ...a.tags].join(' ');
}

export function scoreByKeyword(query: string, articles: KnowledgeBaseArticle[]): { id: string; score: number }[] {
  const docs = articles.map((a) => tokenise(articleText(a)));
  const avgLen = docs.reduce((n, d) => n + d.length, 0) / (docs.length || 1) || 1;
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const queryTerms = [...new Set(tokenise(query))];
  const scored = articles.map((a, i) => {
    const tf = new Map<string, number>();
    for (const t of docs[i]) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    for (const term of queryTerms) {
      const f = tf.get(term);
      if (!f) continue;
      const n = df.get(term)!;
      const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
      score += (idf * f * (K1 + 1)) / (f + K1 * (1 - B + (B * docs[i].length) / avgLen));
    }
    return { id: a.id, score };
  });
  return scored.sort((x, y) => y.score - x.score);
}

export function rankByKeyword(query: string, articles: KnowledgeBaseArticle[]): string[] {
  return scoreByKeyword(query, articles).map((s) => s.id);
}
