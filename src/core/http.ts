import { KnowledgeBaseUnavailableError, ModelOutputError, resolveTicket, type ResolveDeps } from './resolve-ticket.ts';
import { TicketSchema } from './schemas.ts';

export interface HttpResult {
  status: number;
  body: unknown;
}

export async function handleResolve(body: unknown, deps: ResolveDeps): Promise<HttpResult> {
  const parsed = TicketSchema.safeParse(body);
  if (!parsed.success || parsed.data.ticket_info.trim() === '') {
    return { status: 400, body: { error: 'ticket_info is required and must be a non-empty string' } };
  }
  try {
    return { status: 200, body: await resolveTicket(parsed.data.ticket_info, deps) };
  } catch (err) {
    if (err instanceof KnowledgeBaseUnavailableError) {
      return { status: 502, body: { error: 'The knowledge base is unreachable and there is no saved copy' } };
    }
    if (err instanceof ModelOutputError) {
      return { status: 422, body: { error: err.message } };
    }
    throw err;
  }
}
