import { readFileSync } from 'node:fs';
import { resolveTicket, type ResolveDeps } from './resolve-ticket.ts';
import { TicketSchema, type FinalResult } from './schemas.ts';

export interface BatchEntry {
  index: number;
  result?: FinalResult;
  error?: string;
}

export function loadTicketsFile(path: string): unknown[] {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    throw new Error(`Cannot read the tickets file: ${path}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('The tickets file is not valid JSON');
  }
  if (!Array.isArray(data)) {
    throw new Error('The tickets file must contain an array of tickets');
  }
  return data;
}

export async function runBatch(tickets: unknown[], deps: ResolveDeps): Promise<BatchEntry[]> {
  const out: BatchEntry[] = [];
  for (const [index, raw] of tickets.entries()) {
    const parsed = TicketSchema.safeParse(raw);
    if (!parsed.success || parsed.data.ticket_info.trim() === '') {
      out.push({ index, error: 'ticket_info is required and must be a non-empty string' });
      continue;
    }
    try {
      out.push({ index, result: await resolveTicket(parsed.data.ticket_info, deps) });
    } catch (err) {
      out.push({ index, error: (err as Error).message });
    }
  }
  return out;
}
