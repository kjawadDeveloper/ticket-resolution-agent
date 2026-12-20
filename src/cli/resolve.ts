import { loadTicketsFile, runBatch } from '../core/batch.ts';
import { buildDeps } from '../mastra/deps.ts';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run resolve -- <tickets.json>');
  process.exit(1);
}
try {
  const results = await runBatch(loadTicketsFile(file), buildDeps());
  console.log(JSON.stringify(results, null, 2));
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
