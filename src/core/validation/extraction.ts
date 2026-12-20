import { ENVIRONMENTS, TICKET_TYPES, ExtractedTicketSchema, type ExtractedTicket } from '../schemas.ts';

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

export function validateExtraction(ticketText: string, raw: unknown): ExtractedTicket {
  const parsed = ExtractedTicketSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('Extraction does not match the expected shape');
  }
  const value = parsed.data;
  if (!ENVIRONMENTS.includes(value.environment) || !TICKET_TYPES.includes(value.ticketType)) {
    throw new Error('Extraction used a value outside the allowed lists');
  }
  if (value.finalError !== null && !squash(ticketText).includes(squash(value.finalError))) {
    throw new Error('finalError does not appear word for word in the ticket');
  }
  return value;
}
