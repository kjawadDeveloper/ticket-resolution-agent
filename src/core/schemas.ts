import { z } from 'zod';

export const TicketSchema = z.object({
  ticket_info: z.string().min(1).describe('The full raw ticket text, exactly as it was written.'),
});
export type Ticket = z.infer<typeof TicketSchema>;

export const KnowledgeBaseArticleSchema = z.object({
  id: z.string().describe('Unique article ID, for example KB-009.'),
  title: z.string().describe('Short title of the article.'),
  category: z.string().describe('Area the article belongs to.'),
  last_updated: z.string().describe('Date the article was last updated.'),
  symptoms: z.string().describe('What the engineer sees when this problem happens.'),
  error_signatures: z.array(z.string()).describe('Error messages or codes that identify the problem. May be empty.'),
  root_cause: z.string().describe('Why the problem happens.'),
  resolution_steps: z.array(z.string()).describe('Ordered steps that fix the problem.'),
  tags: z.array(z.string()).describe('Free-form labels.'),
});
export type KnowledgeBaseArticle = z.infer<typeof KnowledgeBaseArticleSchema>;

export const KnowledgeBaseSnapshotSchema = z.object({
  fetchedAt: z.string().describe('ISO timestamp of when the articles were fetched. Used for the TTL check.'),
  articles: z.array(KnowledgeBaseArticleSchema),
  embeddings: z
    .record(z.string(), z.array(z.number()))
    .optional()
    .describe('Article ID to embedding vector. Absent when embeddings are unavailable.'),
});
export type KnowledgeBaseSnapshot = z.infer<typeof KnowledgeBaseSnapshotSchema>;

export const ENVIRONMENTS = ['prod', 'test', 'prod+test', 'unknown'] as const;
export const TICKET_TYPES = ['pipeline-failure', 'data-quality', 'other'] as const;

export const ExtractedTicketSchema = z.object({
  job: z.string().nullable().describe('Name of the failed job or pipeline, or null if the ticket does not give one.'),
  environment: z.enum(ENVIRONMENTS).describe('Environment the failure happened in. Use unknown if the ticket does not say.'),
  ticketType: z.enum(TICKET_TYPES).describe('pipeline-failure for a failed run, data-quality for a report about wrong data, other otherwise.'),
  finalError: z
    .string()
    .nullable()
    .describe('The final error message, copied word for word from the ticket. Null if the ticket has no error text.'),
  problem: z.string().describe('The problem in one or two plain sentences.'),
});
export type ExtractedTicket = z.infer<typeof ExtractedTicketSchema>;

export const OUTCOMES = ['resolved', 'no-known-fix'] as const;
export const CONFIDENCES = ['high', 'medium', 'low'] as const;

export const ResolutionResultSchema = z.object({
  summary: z.string().describe('Plain-language description of the problem.'),
  outcome: z.enum(OUTCOMES).describe('resolved if a knowledge base article covers the problem, otherwise no-known-fix.'),
  confidence: z.enum(CONFIDENCES).describe('How sure the answer is. Use low when the ticket has little detail.'),
  citations: z
    .array(z.object({ articleId: z.string(), title: z.string() }))
    .describe('The knowledge base articles the answer is based on. Empty when the outcome is no-known-fix.'),
  steps: z.array(z.string()).describe('Steps taken from the cited articles. Empty when the outcome is no-known-fix.'),
  triage: z
    .string()
    .nullable()
    .describe('Only for no-known-fix: general triage advice, clearly not from the knowledge base. Otherwise null.'),
  missingInformation: z.array(z.string()).describe('What the engineer should find out to be sure of the cause.'),
  knowledgeBaseFetchedAt: z.string().describe('ISO timestamp of the knowledge base copy used for this answer.'),
  knowledgeBaseStale: z.boolean().describe('True when a saved copy was used after a failed refresh.'),
});
export type ResolutionResult = z.infer<typeof ResolutionResultSchema>;

export const CitedArticleSchema = z.object({
  articleId: z.string().describe('ID of the cited knowledge base article.'),
  title: z.string().describe('Real title of the article, copied from the knowledge base.'),
  category: z.string().describe('Area the article belongs to, copied from the knowledge base.'),
  lastUpdated: z.string().describe('Date the article was last updated, copied from the knowledge base.'),
  symptoms: z.string().describe('What the engineer sees when this problem happens, copied from the knowledge base.'),
  errorSignatures: z.array(z.string()).describe('Error messages or codes that identify the problem. May be empty.'),
  rootCause: z.string().describe('Why the problem happens, copied from the knowledge base.'),
  resolutionSteps: z.array(z.string()).describe('Ordered steps that fix the problem, copied from the knowledge base.'),
  tags: z.array(z.string()).describe('Free-form labels. May be empty.'),
});
export type CitedArticle = z.infer<typeof CitedArticleSchema>;

export const FinalResultSchema = ResolutionResultSchema.extend({
  citations: z.array(CitedArticleSchema).describe('The cited articles in full, copied from the knowledge base in code. Empty when the outcome is no-known-fix.'),
});
export type FinalResult = z.infer<typeof FinalResultSchema>;

export const ExpectedAnswerSchema = z.object({
  ticketId: z.string(),
  expectedArticles: z.array(z.string()),
  expectedOutcome: z.enum(OUTCOMES),
});
export type ExpectedAnswer = z.infer<typeof ExpectedAnswerSchema>;
