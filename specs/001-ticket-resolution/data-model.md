# Data Model

All shapes are defined as Zod schemas, which give both the TypeScript types and the runtime validation.

## Ticket
| Field | Type | Notes |
|-------|------|-------|
| `ticket_info` | string, required, non-empty | The full raw ticket text. The only required field. |

Tickets are loaded from a JSON array of `{ ticket_info }`, or created from pasted text.

## KnowledgeBaseArticle
| Field | Type | Notes |
|-------|------|-------|
| `id` | string | For example `KB-009`. Unique. |
| `title` | string | |
| `category` | string | |
| `last_updated` | string | |
| `symptoms` | string | |
| `error_signatures` | string[] | May be empty. |
| `root_cause` | string | |
| `resolution_steps` | string[] | |
| `tags` | string[] | |

## KnowledgeBaseSnapshot (the cache file)
| Field | Type | Notes |
|-------|------|-------|
| `fetchedAt` | ISO timestamp | Used for the TTL check. |
| `articles` | KnowledgeBaseArticle[] | |
| `embeddings` | record of article id to number[] | Absent when embeddings are unavailable. |

## ExtractedTicket (output of the extract step)
| Field | Type | Validation |
|-------|------|------------|
| `job` | string or null | |
| `environment` | `prod`, `test`, `prod+test` or `unknown` | Must be one of these. |
| `ticketType` | `pipeline-failure`, `data-quality` or `other` | Must be one of these. |
| `finalError` | string or null | If not null, must appear word for word in the ticket text. |
| `problem` | string | One or two sentences in plain language. |

## RetrievedArticles (output of the retrieve step)
The top 4 articles by fused ranking (`article`, `score`, `matchedBy`: keyword, embedding or both). The number 4 is a single setting that the evals can tune.

## ResolutionResult (the final output)
| Field | Type | Validation |
|-------|------|------------|
| `summary` | string | Plain-language description of the problem. |
| `outcome` | `resolved` or `no-known-fix` | |
| `confidence` | `high`, `medium` or `low` | |
| `citations` | list of `{ articleId, title }` from the model; list of full cited articles in the final result (changed by `003-tabbed-results`, see its `data-model.md`) | Every `articleId` must exist in the knowledge base. Each article appears once. Empty when the outcome is `no-known-fix`. |
| `steps` | string[] | Taken from the cited articles. Empty when the outcome is `no-known-fix`. |
| `triage` | string or null | Present only for `no-known-fix`, labelled as not from the knowledge base. |
| `missingInformation` | string[] | What the engineer should find out. |
| `knowledgeBaseFetchedAt` | ISO timestamp | When the knowledge base copy used for this answer was fetched (`KnowledgeBaseSnapshot.fetchedAt`). Always shown to the user. |
| `knowledgeBaseStale` | boolean | True when a saved copy was used after a failed refresh. |

### Rules enforced by the verify step
- `resolved` needs at least one citation. `no-known-fix` has none, and has a `triage`.
- Every cited ID must exist in the current knowledge base. A violation is a failed ticket and not a result.

## ExpectedAnswer (evals only)
| Field | Type | Notes |
|-------|------|-------|
| `ticketId` | string | Taken from the first line of the ticket, for example `INC-52445`. |
| `expectedArticles` | string[] | Empty when no article covers the ticket. |
| `expectedOutcome` | same values as `outcome` | |

## State flow for one ticket
`Ticket` → extract → `ExtractedTicket` → retrieve → `RetrievedArticles` → resolve → draft `ResolutionResult` → verify → final `ResolutionResult`, or a clear error.
