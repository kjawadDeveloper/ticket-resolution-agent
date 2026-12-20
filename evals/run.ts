import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { runEvals } from '@mastra/core/evals';
import { buildDeps } from '../src/mastra/deps.ts';
import { resolveTicket, type ResolveDeps } from '../src/core/resolve-ticket.ts';
import { FinalResultSchema, TicketSchema } from '../src/core/schemas.ts';
import { loadTicketsFile } from '../src/core/batch.ts';
import { buildScorers } from './scorers.ts';
import type { ExpectedAnswer } from './types.ts';

const CACHE_FILE = '.cache/eval-scores.json';
type ScoreCache = Record<string, Record<string, Record<string, number>>>;
const cache: ScoreCache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, 'utf8')) : {};
const saveCache = () => {
  mkdirSync('.cache', { recursive: true });
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
};
const failedNow = new Set<string>();

const ticketId = (text: string) => /INC-\d+/.exec(text)?.[0] ?? 'unknown';

function workflowFor(id: string, deps: ResolveDeps) {
  const step = createStep({
    id,
    inputSchema: TicketSchema,
    outputSchema: FinalResultSchema,
    execute: async ({ inputData }) => {
      try {
        return await resolveTicket(inputData.ticket_info, deps);
      } catch (err) {
        failedNow.add(`${id}:${ticketId(inputData.ticket_info)}`);
        console.log(`[${id}] ${ticketId(inputData.ticket_info)} FAILED: ${(err as Error).message}`);
        throw err;
      }
    },
  });
  return createWorkflow({ id, inputSchema: TicketSchema, outputSchema: FinalResultSchema }).then(step).commit();
}

async function evaluate(label: string, deps: ResolveDeps, data: { input: { ticket_info: string }; groundTruth: ExpectedAnswer }[], known: Set<string>) {
  const done = (cache[label] ??= {});
  const todo = data.filter((d) => !done[d.groundTruth.ticketId]);
  console.log(`[${label}] ${data.length - todo.length} cached, ${todo.length} to run`);
  if (todo.length) {
    await runEvals({
      target: workflowFor(`eval-${label}`, deps),
      data: todo,
      scorers: buildScorers(known),
      concurrency: 1,
      onItemComplete: ({ item, scorerResults }) => {
        const id = (item.groundTruth as ExpectedAnswer).ticketId;
        if (failedNow.has(`eval-${label}:${id}`)) return;
        const scores = Object.fromEntries(Object.entries(scorerResults).map(([k, v]: [string, any]) => [k, v?.score]));
        done[id] = scores;
        saveCache();
        console.log(`[${label}] ${id} ${Object.entries(scores).map(([k, v]) => `${k}=${v}`).join(' ')}`);
      },
    });
  }
  const ids = data.map((d) => d.groundTruth.ticketId);
  const scored = ids.filter((id) => done[id]);
  const names = Object.keys(done[scored[0]] ?? {});
  console.log(`\n[${label}] ${scored.length} of ${ids.length} tickets scored; average scores:`);
  for (const n of names) console.log(`  ${n}: ${(scored.reduce((a, id) => a + done[id][n], 0) / scored.length).toFixed(3)}`);
  const misses = scored.filter((id) => names.some((n) => done[id][n] !== 1));
  console.log(`[${label}] misses: ${misses.length ? misses.join(', ') : 'none'}`);
  console.log(`[${label}] not scored (failed, run again): ${ids.filter((id) => !done[id]).join(', ') || 'none'}\n`);
}

const expected: ExpectedAnswer[] = JSON.parse(readFileSync('evals/expected.json', 'utf8'));
const tickets = ([...loadTicketsFile('data/tickets.json'), ...loadTicketsFile('evals/injection-tickets.json')] as { ticket_info: string }[]);
const data = tickets.map((t) => {
  const truth = expected.find((e) => e.ticketId === ticketId(t.ticket_info));
  if (!truth) throw new Error(`No expected answer for ${ticketId(t.ticket_info)}`);
  return { input: t, groundTruth: truth };
});

const deps = buildDeps();
const known = new Set((await deps.knowledgeBase()).snapshot.articles.map((a) => a.id));

await evaluate('hybrid', deps, data, known);
await evaluate('all-articles', { ...deps, shortlistSize: known.size }, data, known);
