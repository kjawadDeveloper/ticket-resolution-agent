import { Agent } from '@mastra/core/agent';
import { recordUsage } from '../usage.ts';
import { EXTRACT_SYSTEM } from '../../core/resolve-ticket.ts';
import { ExtractedTicketSchema } from '../../core/schemas.ts';

export const extractorAgent = new Agent({
  id: 'extractor',
  name: 'extractor',
  instructions: EXTRACT_SYSTEM,
  model: process.env.EXTRACT_MODEL || 'anthropic/claude-haiku-5-5',
});

export async function extract(call: { user: string }): Promise<unknown> {
  const res = await extractorAgent.generate(call.user, {
    structuredOutput: { schema: ExtractedTicketSchema },
    modelSettings: { temperature: 0 },
  });
  recordUsage('extract', res.usage);
  return res.object;
}

