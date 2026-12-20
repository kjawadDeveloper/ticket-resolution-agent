import type { KnowledgeBaseResult } from './knowledge-base/cache.ts';
import { buildQuery, retrieve } from './retrieval/retrieve.ts';
import type { ExtractedTicket, FinalResult } from './schemas.ts';
import { UNTRUSTED_SYSTEM_INSTRUCTION, wrapUntrusted } from './security/untrusted.ts';
import { validateExtraction } from './validation/extraction.ts';
import { verifyResult } from './validation/result.ts';

export interface ModelCall {
  system: string;
  user: string;
}

export interface ResolveDeps {
  knowledgeBase: () => Promise<KnowledgeBaseResult>;
  extract: (call: ModelCall) => Promise<unknown>;
  resolve: (call: ModelCall) => Promise<unknown>;
  embedQuery?: (text: string) => Promise<number[]>;
  shortlistSize?: number;
}

export class ModelOutputError extends Error {}
export class KnowledgeBaseUnavailableError extends Error {}

export const EXTRACT_SYSTEM =
  'You read a failed data-pipeline ticket and pull out facts. Copy the final error word for word from the ticket. ' +
  'Do not guess: use null or unknown when the ticket does not say. ' +
  UNTRUSTED_SYSTEM_INSTRUCTION;

export const RESOLVE_SYSTEM =
  'You propose a resolution for a failed pipeline ticket using only the knowledge base articles provided. ' +
  'Cite only article IDs that appear in the articles. Take steps from the cited articles and do not invent steps. ' +
  'If no article covers the problem, use outcome no-known-fix, no citations, no steps, and give a short triage note. ' +
  'Use low confidence when the ticket has little detail. ' +
  UNTRUSTED_SYSTEM_INSTRUCTION;

async function extractFacts(ticket: string, deps: ResolveDeps): Promise<ExtractedTicket> {
  let lastReason = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const retryNote = attempt === 0 ? '' : `\n\nYour previous answer was rejected: ${lastReason}. Try again.`;
    const raw = await deps.extract({
      system: EXTRACT_SYSTEM,
      user: `Ticket:\n${wrapUntrusted(ticket).text}${retryNote}`,
    });
    try {
      return validateExtraction(ticket, raw);
    } catch (err) {
      lastReason = (err as Error).message;
    }
  }
  throw new ModelOutputError(`The extraction step could not produce a valid answer: ${lastReason}`);
}

export async function resolveTicket(ticket: string, deps: ResolveDeps): Promise<FinalResult> {
  let kb: KnowledgeBaseResult;
  try {
    kb = await deps.knowledgeBase();
  } catch (err) {
    throw new KnowledgeBaseUnavailableError((err as Error).message);
  }

  const extracted = await extractFacts(ticket, deps);

  const queryVector = deps.embedQuery && kb.snapshot.embeddings ? await deps.embedQuery(buildQuery(extracted, ticket)).catch(() => undefined) : undefined;
  const shortlist = retrieve(extracted, ticket, kb.snapshot, queryVector, deps.shortlistSize);

  const user = [
    'Ticket:',
    wrapUntrusted(ticket).text,
    'Extracted facts:',
    wrapUntrusted(JSON.stringify(extracted)).text,
    'Knowledge base articles:',
    ...shortlist.map((a) => wrapUntrusted(JSON.stringify(a)).text),
  ].join('\n');

  const raw = await deps.resolve({ system: RESOLVE_SYSTEM, user });
  let result: FinalResult;
  try {
    result = verifyResult(raw, kb.snapshot.articles);
  } catch (err) {
    throw new ModelOutputError(`The resolution step could not produce a valid answer: ${(err as Error).message}`);
  }
  return { ...result, knowledgeBaseFetchedAt: kb.snapshot.fetchedAt, knowledgeBaseStale: kb.stale };
}
