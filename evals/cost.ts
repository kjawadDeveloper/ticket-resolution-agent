import { buildDeps } from '../src/mastra/deps.ts';
import { resolveTicket } from '../src/core/resolve-ticket.ts';
import { loadTicketsFile } from '../src/core/batch.ts';
import { takeUsage } from '../src/mastra/usage.ts';

// USD per million tokens, from the published price list for the default models (Sonnet 5.5, Haiku 5.5).
// If EXTRACT_MODEL or RESOLVE_MODEL is changed in .env, update these.
const PRICE = { extract: { input: 0.1, output: 0.5 }, resolve: { input: 2, output: 10 } };

const tickets = [...loadTicketsFile('data/tickets.json'), ...loadTicketsFile('evals/injection-tickets.json')] as { ticket_info: string }[];
const deps = buildDeps();
const known = (await deps.knowledgeBase()).snapshot.articles.length;

async function pass(label: string, shortlistSize: number | undefined) {
  takeUsage();
  let failed = 0;
  for (const t of tickets) {
    try {
      await resolveTicket(t.ticket_info, { ...deps, shortlistSize });
    } catch {
      failed++;
    }
  }
  const usage = takeUsage();
  let cost = 0;
  console.log(`\n[${label}] ${tickets.length} tickets, ${failed} failed`);
  for (const [step, u] of Object.entries(usage)) {
    const c = (u.input * PRICE[step as 'extract' | 'resolve'].input + u.output * PRICE[step as 'extract' | 'resolve'].output) / 1e6;
    cost += c;
    console.log(`  ${step.padEnd(8)} calls=${u.calls}  tokens in=${u.input}  out=${u.output}  cost=$${c.toFixed(4)}`);
  }
  console.log(`  total cost=$${cost.toFixed(4)}  per ticket=$${(cost / tickets.length).toFixed(5)}`);
}

await pass('hybrid (top 4 articles)', undefined);
await pass(`all-articles (${known})`, known);
