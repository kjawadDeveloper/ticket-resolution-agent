# Implementation Plan: UI Polish

**Branch**: `002-ui-polish` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

## Summary

Restyle the custom ticket page into a light, minimal, polished UI: header, input card, card-per-section results with colour-coded pills, loading shimmer, friendly error and notice banners, Ctrl/Cmd+Enter submit, and a mobile layout. Only `src/ui/index.html` and its page test change. The `/resolve` request and response are untouched. See [research.md](./research.md) for the design decisions.

## Technical Context

**Language/Version**: HTML, CSS and plain browser JavaScript (inline, one file). Project runtime is Node.js >= 22.18.

**Primary Dependencies**: None added. No framework, no CSS library, no web fonts, no icons package (constitution VIII).

**Storage**: N/A

**Testing**: `node --test` (`npm test`). Page checks live in `tests/integration/page.test.ts` and read the HTML file as text.

**Target Platform**: Modern evergreen desktop browsers, plus a narrow (~375px) viewport.

**Project Type**: Web service with one static page served by Mastra at its HTML route (`src/mastra/index.ts`).

**Performance Goals**: Page loads instantly (single file, no external requests).

**Constraints**: Render all ticket and model text with `textContent` only. Keep `Process` button, `fetch('/resolve')` POST, the "Based on the knowledge base as of" text and `knowledgeBaseStale` handling.

**Scale/Scope**: One page, one file, about 5 UI states.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status |
|-----------|--------|
| I. Grounded Answers Only | Pass. Cited articles keep their own section. The triage note stays labelled as not from the knowledge base. |
| II. Honest Uncertainty | Pass. Confidence is a prominent colour-coded label. Unknown values still show. |
| III. Runs With Minimal Setup | Pass. No new setup or commands. |
| IV. Any Ticket In, Same Format | Pass. Nothing is tied to sample tickets or articles. |
| V. Decisions Are Written Down | Pass. Decisions are in `research.md`. They will also be added to `specs/001-ticket-resolution/decisions.md` during implementation. |
| VI. Measured, Not Assumed | N/A. No prompt or retrieval change, so no eval is needed. |
| VII. Integration Tests First | Pass. Page tests are written first and must fail before the page changes. Live evals are not touched. |
| VIII. Few Dependencies | Pass. Zero new dependencies. |
| IX. Secrets In .env | Pass. The page handles no secrets. |
| Technology: UI | Pass. This is the "small custom page". Mastra Studio is untouched. |

**Post-design re-check**: Pass, with no violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-ui-polish/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md
├── checklists/
│   └── requirements.md
└── tasks.md             # created by /speckit.tasks
```

### Source Code (repository root)

```text
src/ui/index.html                     # modified: styles, markup, script
tests/integration/page.test.ts        # modified: new page checks
```

**Structure Decision**: Keep the existing single-file page. Splitting into separate CSS and JS files would need extra static-file serving in `src/mastra/index.ts`, which is outside this feature's scope.

## Complexity Tracking

No constitution violations. Nothing to justify.
