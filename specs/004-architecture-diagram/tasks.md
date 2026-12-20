---

description: "Task list for Architecture Diagram with Tradeoffs"
---

# Tasks: Architecture Diagram with Tradeoffs

**Input**: Design documents from `/specs/004-architecture-diagram/`

**Prerequisites**: plan.md, spec.md, quickstart.md

**Tests**: Required (constitution principle VII). The checks are text-based and need no API key. Write them first and confirm they fail.

**Organization**: One new file, so the stories are done in order and nothing is parallel.

## Phase 1: Setup

- [x] T001 Run `npm test` and record the passing count as the baseline.

## Phase 2: Tests first ⚠️

- [x] T002 Write `tests/integration/architecture.test.ts` (read `docs/architecture.html`, `docs/design.md` and `specs/001-ticket-resolution/decisions.md` as text) with these tests, and confirm they fail because the file does not exist:
  - `the file has Architecture and Tradeoffs tabs` (matches `tablist`, `tabpanel`, `aria-selected`, `Architecture`, `Tradeoffs`, and the keys `ArrowRight`, `ArrowLeft`, `Home`, `End`)
  - `the diagram is an inline SVG with a title and description` (matches `<svg`, `role="img"`, `<title`, `<desc`)
  - `the diagram names every stage and component` (matches `Extract`, `Retrieve`, `Resolve`, `Verify`, `Knowledge base`, `Disk cache` or `saved copy`, `POST /resolve`, `Evals`)
  - `the file loads nothing from the network` (no `src=` or `href=` with `http`, no `@import`, no `url(http`)
  - `every decision number exists in the decision log` (collect `D\d+` from the file and assert each has a `## D<number>.` heading in the log)
  - `every area in the design decisions table is on the Tradeoffs tab` (parse the first column of the "Decisions and alternatives" table in `docs/design.md`, strip the `(D…)` part, and assert each name appears in the file)
  - `the file has the production changes list` (matches `What changes in production` and `Reranker`)
  - `the file has no secrets or origin names` (no `sk-ant`, no `KNOWLEDGE_BASE_URL=`, no `http` URL at all)

## Phase 3: User Story 1 - See how the system fits together (P1) 🎯 MVP

- [x] T003 [US1] Create `docs/architecture.html` with the shared look (copy the CSS variables from `src/ui/index.html`), the header, the tab strip and panels, and the inline SVG diagram per plan.md (knowledge base and saved copy on top, workflow container with four stages, result, manual evals, legend). Give each box a `<title>` and the whole SVG `role="img"`, `aria-labelledby`, `<title>` and `<desc>`. Cite decision numbers on each stage.
- [x] T004 [US1] Add the numbered text version of the flow under the diagram (FR-007). The stage-name and SVG tests pass.

## Phase 4: User Story 2 - Read the tradeoffs (P1)

- [x] T005 [US2] Add the Tradeoffs panel: the table (area, chosen, rejected, tradeoff, decision) with every row from the `docs/design.md` decisions table, plus the rows for full cited articles and tabbed results (D40, D41) and the page tabs, then the "What changes in production" list. All the content comes from `docs/design.md` and the decision log.
- [x] T006 [US2] Add the tab script (click, arrows, Home, End, roving `tabindex`, `aria-selected`, `hidden`). The tab tests and the table tests pass.

## Phase 5: User Story 3 - Works as a single file, anywhere (P2)

- [x] T007 [US3] Make it responsive: the SVG scales with its box (`viewBox`, `width: 100%`), the diagram box and the table wrapper scroll on their own (`overflow-x: auto`), and check about 375px in an iframe and 1000px in a headless browser screenshot. Fix any sideways page scroll or clipped text.

## Phase 6: Polish

- [x] T008 [P] Update `docs/design.md`: change "D1 to D38" to "D1 to D42" and add a link to `architecture.html`.
- [x] T009 [P] Add the file to the README (one line with a link).
- [x] T010 [P] Add decision D42 to `specs/001-ticket-resolution/decisions.md`: inline SVG in one file, why not Mermaid or HTML boxes, the drift guard, and the tradeoff (hand-drawn, so it must be updated by hand when the design changes).
- [x] T011 Run `npm test`. Expected: everything passes, including the baseline from T001.
- [ ] T023 Ask the owner for approval, then commit `docs/architecture.html`, the test, the doc changes and `specs/004-architecture-diagram/`. Show the exact file list and message first.

## Phase 7: User Story 4 - Performance tab (P1)

- [x] T012 [US4] Add failing tests to `tests/integration/architecture.test.ts`: `the file has a Performance tab comparing hybrid and all articles` (matches `Performance`, `Hybrid`, `All 27 articles`, `37 of 37`) and `every performance number also appears in docs/design.md` (for `122,125`, `445,380`, `$0.41`, `$1.06`, `$0.011`, `$0.029` assert both the file and `docs/design.md` contain it). Confirm they fail.
- [x] T013 [US4] In `docs/architecture.html` add the third tab and panel: accuracy for both modes (37 of 37 on outcome, expected article and no invented citation), bars for resolve input tokens per ticket (about 3.3k against 12k), cost per ticket ($0.011 against $0.029) and cost for 37 tickets ($0.41 against $1.06), a token table (extract and resolve, in and out), the cache timing note, and the caveats. Bars are HTML and CSS, scaled against the larger value. Confirm T012 passes and the tab tests still pass.
- [x] T014 [US4] Check the tab at about 375px and on desktop. Fix any overflow.
- [x] T015 Update the Decision list in `specs/001-ticket-resolution/decisions.md` D42 to mention the Performance tab, and the README Architecture line to say three tabs.
- [x] T016 Run `npm test`. Expected: everything passes.

## Phase 8: User Story 5 - Requirements tab (P1)

- [x] T017 [US5] Add failing tests to `tests/integration/architecture.test.ts` (neutrality is covered repository-wide by `tests/integration/neutrality.test.ts`): `the Requirements tab gives every requirement a status` (at least 13 `data-status=` attributes, plus `Achieved` and `Open check`), `the Requirements tab covers the headline requirements` (matches `Mastra`, `Anthropic`, `ticket_info`, `npm run resolve`, `34`), and `every file path in the Requirements tab exists` (collect `<code>` tokens with no spaces that end in `.md`, `.json`, `.ts`, `.html` or `/`, and assert each exists relative to the repository root). Confirm they fail.
- [x] T018 [US5] Before writing, check each claim against the repository: file existence, the test and sample counts, and the open items in `specs/001-ticket-resolution/tasks.md` (T044, T045) and the open items in `docs/design.md`. Record anything that is not true as an open check, not as achieved.
- [x] T019 [US5] Add the Requirements tab and panel to `docs/architecture.html`: a summary line, then a table (requirement, status chip, how it was achieved, evidence) with these rows: understand the ticket, propose a resolution from known articles, architecture is the builder's choice, built with Mastra and Anthropic or OpenAI models, it runs and works (Open check: the hand run of the quickstart with the real model and the three-run consistency check), works on other tickets in the same format, short design document, decisions and tradeoffs including retrieval, knowledge base from the REST endpoint, the 34 sample tickets, tickets vary in length and detail, code and design document in a Git repository, AI tools allowed and decisions explainable. Add a short "Beyond the brief" list. Use only neutral wording.
- [x] T020 [US5] Check the tab on desktop and at about 375px, and the keyboard with four tabs.
- [x] T021 Update D42 in `specs/001-ticket-resolution/decisions.md` and the README Architecture line to say four tabs.
- [x] T022 Run `npm test`. Expected: everything passes.

## Dependencies & Execution Order

T001 → T002 (must fail) → T003 → T004 → T005 → T006 → T007 → T008 to T010 (parallel, different files) → T011 → T012 (must fail) → T013 → T014 → T015 → T016 → T017 (must fail) → T018 → T019 → T020 → T021 → T022 → T023.

## Notes

- Content comes only from `docs/design.md` and the decision log. Do not invent anything.
- No external requests, no secrets, no supplier or origin names.
