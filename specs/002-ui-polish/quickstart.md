# Quickstart: Validate UI Polish

## Prerequisites

- `npm install` done and `ANTHROPIC_API_KEY` and `KNOWLEDGE_BASE_URL` set in `.env` (see the project README).

## 1. Automated checks (no API key needed)

```bash
npm test
```

Expected: all tests pass, including the page tests in `tests/integration/page.test.ts` (textarea, Process button, POST to `/resolve`, knowledge-base date line, `knowledgeBaseStale`, no `innerHTML`, pill classes, disabled button handling, keyboard shortcut, mobile breakpoint).

## 2. Manual visual check

```bash
npm run dev
```

Open the custom page (see the README for its URL). Check each state against [the UI contract](./contracts/ui-contract.md):

| State | How to reach it | Expected |
|-------|-----------------|----------|
| Empty | Open the page | Title, instruction, input card, Process button, consistent light style |
| Empty submit | Click Process with no text | Friendly "paste a ticket" message |
| Loading | Submit a real ticket | Shimmer placeholders, button disabled, no second request on double-click |
| Resolved | Ticket with a known fix | Green outcome pill, confidence pill, citations, numbered steps, KB date |
| No known fix | Ticket with no matching article | Amber pill, no citations or steps sections |
| Triage note | A result that has one | Section labelled as not from the knowledge base |
| Stale | Make the knowledge base unreachable after a first successful run | Amber saved-copy notice |
| Error | Stop the server and submit | Red error banner, button usable again |
| Shortcut | Press Ctrl/Cmd+Enter with text | Submits like the button |
| Narrow | Resize to about 375px | No horizontal scroll in any state |

## 3. Out of scope

Live evals (`npm run eval`) are not needed. Model behaviour does not change.
