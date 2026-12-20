import type { KnowledgeBaseArticle } from '../../src/core/schemas.ts';

export const fakeArticles: KnowledgeBaseArticle[] = [
  {
    id: 'KB-101',
    title: 'Flight call times out',
    category: 'Network',
    last_updated: '2025-01-10',
    symptoms: 'Copy step fails after a long wait with a timeout.',
    error_signatures: ['Deadline Exceeded'],
    root_cause: 'The source query runs longer than the allowed deadline.',
    resolution_steps: ['Narrow the query window.', 'Rerun the pipeline.'],
    tags: ['timeout'],
  },
  {
    id: 'KB-102',
    title: 'Duplicate key on load',
    category: 'Database',
    last_updated: '2025-02-02',
    symptoms: 'Load fails with a primary key violation.',
    error_signatures: ['2627', 'Violation of PRIMARY KEY constraint'],
    root_cause: 'The same key was loaded twice.',
    resolution_steps: ['Find the duplicate rows.', 'Remove them and rerun.'],
    tags: ['sql'],
  },
  {
    id: 'KB-103',
    title: 'Inner activity failed',
    category: 'Orchestration',
    last_updated: '2025-03-03',
    symptoms: 'The outer message only says an inner activity failed.',
    error_signatures: ['Activity failed because an inner activity failed'],
    root_cause: 'The real error is in the child activity.',
    resolution_steps: ['Open the child run.', 'Find its error and look it up.'],
    tags: ['wrapper-error'],
  },
];

export const fakeArticlesJson = JSON.stringify(fakeArticles);
