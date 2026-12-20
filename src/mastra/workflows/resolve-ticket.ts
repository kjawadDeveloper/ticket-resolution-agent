import { createStep, createWorkflow } from '@mastra/core/workflows';
import { resolveTicket } from '../../core/resolve-ticket.ts';
import { FinalResultSchema, TicketSchema } from '../../core/schemas.ts';
import { buildDeps } from '../deps.ts';

const run = createStep({
  id: 'resolve-ticket',
  description: 'Extract facts, retrieve articles, propose a resolution and verify its citations.',
  inputSchema: TicketSchema,
  outputSchema: FinalResultSchema,
  execute: async ({ inputData }) => resolveTicket(inputData.ticket_info, buildDeps()),
});

export const resolveTicketWorkflow = createWorkflow({
  id: 'resolve-ticket',
  inputSchema: TicketSchema,
  outputSchema: FinalResultSchema,
})
  .then(run)
  .commit();

