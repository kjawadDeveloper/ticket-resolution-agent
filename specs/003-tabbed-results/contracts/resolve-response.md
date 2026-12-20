# Contract: `POST /resolve` response (changed)

Request is unchanged: `{ "ticket_info": "<text>" }`. Errors are unchanged: a non-2xx status with `{ "error": "<message>" }`.

## 200 response

All fields are as in `specs/001-ticket-resolution/contracts/interfaces.md`, except `citations`, whose items now carry the full article:

```json
{
  "summary": "...",
  "outcome": "resolved",
  "confidence": "high",
  "citations": [
    {
      "articleId": "KB-024",
      "title": "Full table copy hangs for days and fails without an error message",
      "category": "...",
      "lastUpdated": "...",
      "symptoms": "...",
      "errorSignatures": [],
      "rootCause": "...",
      "resolutionSteps": ["..."],
      "tags": ["..."]
    }
  ],
  "steps": ["..."],
  "triage": null,
  "missingInformation": [],
  "knowledgeBaseFetchedAt": "2026-12-20T10:00:00.000Z",
  "knowledgeBaseStale": false
}
```

## Guarantees

- Every `citations[].articleId` exists in the knowledge base copy named by `knowledgeBaseFetchedAt`.
- All `citations[]` fields other than `articleId` are copied from that article. The model does not supply them.
- No `articleId` appears twice.
- `no-known-fix` still has `citations: []`.

## Compatibility

Existing readers that use only `articleId` and `title` keep working. The CLI (`npm run resolve`) prints the same JSON with the richer citations.
