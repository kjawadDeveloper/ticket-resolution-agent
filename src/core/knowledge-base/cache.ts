import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  KnowledgeBaseSnapshotSchema,
  type KnowledgeBaseArticle,
  type KnowledgeBaseSnapshot,
} from '../schemas.ts';

export interface GetKnowledgeBaseOptions {
  cacheFile: string;
  ttlSeconds: number;
  fetchArticles: () => Promise<KnowledgeBaseArticle[]>;
  embedTexts?: (texts: string[]) => Promise<number[][]>;
  now?: () => Date;
}

export function articleText(a: KnowledgeBaseArticle): string {
  return [a.title, ...a.symptoms, ...a.error_signatures, a.root_cause].join('\n');
}

export interface KnowledgeBaseResult {
  snapshot: KnowledgeBaseSnapshot;
  stale: boolean;
}

async function readSaved(file: string): Promise<KnowledgeBaseSnapshot | null> {
  try {
    const parsed = KnowledgeBaseSnapshotSchema.safeParse(JSON.parse(await readFile(file, 'utf8')));
    return parsed.success && parsed.data.articles.length > 0 ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function getKnowledgeBase(opts: GetKnowledgeBaseOptions): Promise<KnowledgeBaseResult> {
  const now = (opts.now ?? (() => new Date()))();
  const saved = await readSaved(opts.cacheFile);
  if (saved && now.getTime() - new Date(saved.fetchedAt).getTime() < opts.ttlSeconds * 1000) {
    return { snapshot: saved, stale: false };
  }
  try {
    const articles = await opts.fetchArticles();
    const snapshot: KnowledgeBaseSnapshot = { fetchedAt: now.toISOString(), articles };
    if (opts.embedTexts) {
      try {
        const vectors = await opts.embedTexts(articles.map(articleText));
        snapshot.embeddings = Object.fromEntries(articles.map((a, i) => [a.id, vectors[i]]));
      } catch {
        // Retrieval falls back to keyword search alone (D29).
      }
    }
    await mkdir(dirname(opts.cacheFile), { recursive: true });
    await writeFile(opts.cacheFile, JSON.stringify(snapshot));
    return { snapshot, stale: false };
  } catch (err) {
    if (saved) return { snapshot: saved, stale: true };
    throw new Error(`Could not load the knowledge base and there is no saved copy: ${(err as Error).message}`);
  }
}
