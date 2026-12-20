# Implementation Plan: Tabbed Results with Full Cited Articles

**Branch**: `003-tabbed-results` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

## Summary

Each citation in the final result carries the full knowledge base article, copied by the verify step in code. The custom page shows the result in three tabs (Answer, Source articles, Notes) with an expandable section per article. The model's output shape does not change, so the prompt, retrieval and live eval scores are unaffected. See [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript on Node.js >= 22.18 (erasable syntax only, D33). Plain browser JavaScript and CSS in `src/ui/index.html`.

**Primary Dependencies**: None added. Zod and Mastra already in use.

**Storage**: N/A. Article data comes from the existing knowledge base snapshot.

**Testing**: `node --test` (`npm test`). Deterministic integration and unit tests with fake models. Page tests read the HTML as text. No live evals.

**Target Platform**: Mastra dev server (`npm run dev`), CLI (`npm run resolve`), modern browsers.

**Project Type**: Web service with one custom page, plus a CLI.

**Performance Goals**: No extra request or model call. The response grows by the text of the cited articles only.

**Constraints**: The model must not write article text (FR-002). Existing fields and the "every citation exists" rule keep working. Text is rendered with `textContent` only.

**Scale/Scope**: About 4 source files, 1 page file and a handful of tests.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status |
|-----------|--------|
| I. Grounded Answers Only | Pass, and stronger: the exact article text is shown beside the answer, copied in code. |
| II. Honest Uncertainty | Pass. Confidence stays on the Answer tab. |
| III. Runs With Minimal Setup | Pass. No new setup or commands. |
| IV. Any Ticket In, Same Format | Pass. Nothing is tied to sample tickets or articles. |
| V. Decisions Are Written Down | Pass. Decisions in `research.md`, copied to `specs/001-ticket-resolution/decisions.md` during implementation. |
| VI. Measured, Not Assumed | Pass. The model prompt and retrieval are unchanged, so evals need no rerun. The eval workflow output schema is updated so scoring still reads citations. |
| VII. Integration Tests First | Pass. Integration tests for the endpoint and verify step are written first and must fail. Live evals stay manual. |
| VIII. Few Dependencies | Pass. None added. |
| IX. Secrets In .env | Pass. No secrets are involved. |
| Technology: UI | Pass. Same custom page. |

**Post-design re-check**: Pass, no violations.

## Project Structure

### Documentation (this feature)

```text
specs/003-tabbed-results/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── resolve-response.md
│   └── ui-contract.md
├── checklists/
│   └── requirements.md
└── tasks.md             # created by /speckit.tasks
```

### Source Code (repository root)

```text
src/core/schemas.ts                    # modified: CitedArticleSchema, FinalResultSchema
src/core/validation/result.ts          # modified: verifyResult returns FinalResult
src/core/resolve-ticket.ts             # modified: return type FinalResult
src/core/batch.ts                      # modified: result type FinalResult
src/mastra/workflows/resolve-ticket.ts # modified: outputSchema FinalResultSchema
evals/run.ts                           # modified: workflow outputSchema FinalResultSchema
src/ui/index.html                      # modified: tabs and article sections

tests/unit/validation.test.ts          # modified: full article copied into citations
tests/integration/resolve-ticket.test.ts   # modified: citation carries article fields
tests/integration/resolve-endpoint.test.ts # modified: response matches FinalResultSchema
tests/integration/page.test.ts         # modified: tab and article checks
tests/fakes/articles.ts                # read only, unless a fake lacks a field
```

**Structure Decision**: Keep `ResolutionResultSchema` as the model's answer shape. Add a separate `FinalResultSchema` for what the system returns. Verify builds the second from the first, so the model is never asked for article text. The agent in `src/mastra/agents/resolver.ts` stays untouched.

## Complexity Tracking

No constitution violations. Nothing to justify.
