# Quickstart: Validate Tabbed Results

## Prerequisites

- `npm install` done and `.env` set up as in the project README (only needed for the manual check with a real ticket).

## 1. Automated checks (no API key needed)

```bash
npm test
```

Expected: all tests pass, including:

- `verifyResult` copies the full article into each citation and still replaces a wrong title.
- A duplicate citation appears once.
- The resolve endpoint's response matches `FinalResultSchema` and the citation has all article fields.
- The page tests for the tabs, the article sections and the Notes marker.

## 2. Manual check

```bash
npm run dev
```

Open the custom page at `/resolver` on the dev server (see the README), then check against [the response contract](./contracts/resolve-response.md) and [the UI contract](./contracts/ui-contract.md).

| Scenario | How | Expected |
|----------|-----|----------|
| Full article | Submit a ticket that cites KB-024 (the "Full table copy hangs for days" ticket) | Source articles tab shows every field of KB-024, matching the knowledge base |
| Several citations | A ticket citing more than one article | One section per article, the first open |
| No known fix | A ticket with no matching article | Answer and Notes tabs only. No Source articles tab |
| Saved copy | Make the knowledge base unreachable after a first successful run | Dot on the Notes tab, notice inside it, date still visible |
| Keyboard | Tab to the tab strip, use arrows, Home and End | Selection moves, the selected tab is clear |
| New result | Submit another ticket | Starts on the Answer tab |
| Narrow | About 375px wide | No sideways scrolling in any tab |

## 3. CLI

```bash
npm run resolve -- <tickets.json>
```

Expected: the same JSON as before, with the full article in each citation.

## 4. Out of scope

Live evals (`npm run eval`) are not needed. The model call is unchanged.
