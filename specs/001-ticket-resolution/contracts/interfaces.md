# Interface Contracts

The project exposes three interfaces: an HTTP endpoint, a web page and two commands.

## 1. Web page
- `GET /resolver` returns a single HTML page. It has its own path so it cannot clash with Mastra Studio.
- The page has a text area for the raw ticket, a "Process" button, and a result area.
- The result area shows: the summary, the outcome, a confidence badge, the cited articles (ID and title), the steps, any triage note (labelled as not from the knowledge base), what is missing, and the line "Based on the knowledge base as of {date}". When the saved copy was used after a failed refresh, a notice is added.
- Errors are shown in the result area in plain language.

## 2. Resolve endpoint
`POST /resolve`

Request body:
```json
{ "ticket_info": "<raw ticket text>" }
```

Success response (`200`): a result as in [data-model.md](./data-model.md). Each citation also carries the full article, copied from the knowledge base in code (changed by `003-tabbed-results`, see `specs/003-tabbed-results/contracts/resolve-response.md`). The example below shows only `articleId` and `title` for the citation to stay short:
```json
{
  "summary": "Fetching the last-modified time from the source system timed out.",
  "outcome": "resolved",
  "confidence": "high",
  "citations": [{ "articleId": "KB-002", "title": "Source system query timeouts (Flight SQL 'Deadline Exceeded')" }],
  "steps": ["Check whether the source endpoint is reachable now.", "If reachable, rerun the failed pipeline."],
  "triage": null,
  "missingInformation": [],
  "knowledgeBaseFetchedAt": "2026-12-20T09:15:00Z",
  "knowledgeBaseStale": false
}
```

Error responses:
| Status | When | Body |
|--------|------|------|
| `400` | `ticket_info` missing, empty, or not a string | `{ "error": "..." }` |
| `422` | the model output failed validation after one retry | `{ "error": "..." }` |
| `502` | the knowledge base is unreachable and there is no saved copy | `{ "error": "..." }` |

## 3. Commands
| Command | Purpose |
|---------|---------|
| `npm run dev` | The one way to run the app. Starts Mastra Studio and the custom page and endpoint. |
| `npm run resolve -- <file>` | Reads a tickets JSON file, resolves every ticket and writes one result per ticket (JSON) to standard output. A bad ticket is reported and the run continues. |
| `npm test` | Runs the integration and unit tests with fake model responses. Never calls the real model. |
| `npm run eval` | Manual only. Runs the live evaluation over the provided tickets with the real model. |

## 4. Configuration (`.env`)
| Variable | Required | Meaning |
|----------|----------|---------|
| `ANTHROPIC_API_KEY` | yes | Key for the Claude models. |
| `KNOWLEDGE_BASE_URL` | yes | Where the articles are fetched from. |
| `KNOWLEDGE_BASE_TTL_SECONDS` | no (default 3600) | How long a saved copy stays fresh. |
| `EXTRACT_MODEL` | no | Overrides the extraction model ID. |
| `RESOLVE_MODEL` | no | Overrides the resolution model ID. |
