export interface ExpectedAnswer {
  ticketId: string;
  expectedArticles: string[];
  expectedOutcome: 'resolved' | 'no-known-fix';
}
