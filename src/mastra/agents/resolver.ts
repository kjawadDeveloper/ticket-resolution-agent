import { Agent } from '@mastra/core/agent';
import { recordUsage } from '../usage.ts';
import { RESOLVE_SYSTEM } from '../../core/resolve-ticket.ts';
import { ResolutionResultSchema } from '../../core/schemas.ts';

export const resolverAgent = new Agent({
  id: 'resolver',
  name: 'resolver',
  instructions: RESOLVE_SYSTEM,
  model: process.env.RESOLVE_MODEL || 'anthropic/claude-sonnet-5-5',
});

const ModelAnswerSchema = ResolutionResultSchema.omit({ knowledgeBaseFetchedAt: true, knowledgeBaseStale: true });

export async function resolve(call: { user: string }): Promise<unknown> {
  const res = await resolverAgent.generate(call.user, {
    structuredOutput: { schema: ModelAnswerSchema },
    modelSettings: { temperature: 0 },
  });
  recordUsage('resolve', res.usage);
  // The two knowledge base fields come from the cache, not the model; they are overwritten after verification.
  return { ...(res.object as object), knowledgeBaseFetchedAt: '', knowledgeBaseStale: false };
}
