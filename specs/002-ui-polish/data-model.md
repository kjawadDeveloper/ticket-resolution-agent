# Data Model: UI Polish

This feature adds no data and changes no stored or returned data.

## Result (consumed by the page, unchanged)

Returned by `POST /resolve`. The page reads these fields:

| Field | Type | Page use |
|-------|------|----------|
| `summary` | string | Summary card heading |
| `outcome` | `resolved` \| `no-known-fix` | Outcome pill |
| `confidence` | `high` \| `medium` \| `low` | Confidence pill |
| `citations` | `{ articleId, title }[]` | Cited articles section, hidden when empty |
| `steps` | string[] | Numbered steps section, hidden when empty |
| `triage` | string \| undefined | Triage note section, labelled as not from the knowledge base |
| `missingInformation` | string[] | What is missing section, hidden when empty |
| `knowledgeBaseFetchedAt` | date string | Footer date line |
| `knowledgeBaseStale` | boolean | Saved-copy notice |

Source of truth: `src/core/schemas.ts`.

## Page states

`empty` → `loading` → (`result` | `error`). From `result` or `error` the user can submit again, which goes back to `loading`. The Process button is disabled only in `loading`.
