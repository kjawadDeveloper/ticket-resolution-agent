import type { ExtractedTicket, KnowledgeBaseArticle, KnowledgeBaseSnapshot } from '../schemas.ts';
import { rankByEmbedding } from './embeddings.ts';
import { fuseRankings } from './fusion.ts';
import { scoreByKeyword } from './keyword.ts';

export const SHORTLIST_SIZE = 4;
export const PROTECTED_KEYWORD_MATCHES = 2;

export function buildQuery(extracted: ExtractedTicket, ticketText: string): string {
  const parts = [extracted.finalError, extracted.problem].filter((p): p is string => !!p && p.trim() !== '');
  return parts.length > 0 ? parts.join(' ') : ticketText;
}

export function retrieve(
  extracted: ExtractedTicket,
  ticketText: string,
  snapshot: KnowledgeBaseSnapshot,
  queryVector?: number[],
  size: number = SHORTLIST_SIZE,
): KnowledgeBaseArticle[] {
  const query = buildQuery(extracted, ticketText);
  const keyword = scoreByKeyword(query, snapshot.articles);
  const rankings = [keyword.map((k) => k.id)];
  if (queryVector && snapshot.embeddings) {
    rankings.push(rankByEmbedding(queryVector, snapshot.articles, snapshot.embeddings));
  }
  const protectedIds = rankings.length > 1 ? keyword.filter((k) => k.score > 0).slice(0, PROTECTED_KEYWORD_MATCHES).map((k) => k.id) : [];
  const byId = new Map(snapshot.articles.map((a) => [a.id, a]));
  const ids = [...new Set([...protectedIds, ...fuseRankings(rankings)])].slice(0, size);
  return ids.map((id) => byId.get(id)!);
}
