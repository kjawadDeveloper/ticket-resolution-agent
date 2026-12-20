# Data Model: Tabbed Results with Full Cited Articles

## CitedArticle (new, one per citation in the final result)

Built by the verify step from the knowledge base `KnowledgeBaseArticle` (see `src/core/schemas.ts`). The model only supplies `articleId`.

| Field | Type | Source (knowledge base field) | Rule |
|-------|------|-------------------------------|------|
| `articleId` | string | `id` | Must exist in the knowledge base (existing rule) |
| `title` | string | `title` | Always the real title, never the model's |
| `category` | string | `category` | |
| `lastUpdated` | string | `last_updated` | |
| `symptoms` | string | `symptoms` | |
| `errorSignatures` | string[] | `error_signatures` | May be empty |
| `rootCause` | string | `root_cause` | |
| `resolutionSteps` | string[] | `resolution_steps` | |
| `tags` | string[] | `tags` | May be empty |

## FinalResult (changed: `ResolutionResult` citations)

Same fields as before (`summary`, `outcome`, `confidence`, `steps`, `triage`, `missingInformation`, `knowledgeBaseFetchedAt`, `knowledgeBaseStale`). Only `citations` changes, from `{ articleId, title }[]` to `CitedArticle[]`.

| Rule | Source |
|------|--------|
| `resolved` has at least one citation | existing |
| `no-known-fix` has no citations and no steps, and has a triage note | existing |
| Each `articleId` appears once in `citations` | new (D7) |

## ModelAnswer (unchanged)

The model's output stays `{ summary, outcome, confidence, citations: { articleId, title }[], steps, triage, missingInformation }`. This is `ResolutionResultSchema` without the two knowledge base fields.

## Flow

`ModelAnswer` → `verifyResult` (checks, copies the article, de-duplicates) → `FinalResult` plus the knowledge base date and stale flag → response, CLI, batch and eval output.
