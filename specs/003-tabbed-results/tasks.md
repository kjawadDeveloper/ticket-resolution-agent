---

description: "Task list for Tabbed Results with Full Cited Articles"
---

# Tasks: Tabbed Results with Full Cited Articles

**Input**: Design documents from `/specs/003-tabbed-results/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/resolve-response.md, contracts/ui-contract.md, quickstart.md

**Tests**: Required. The constitution (principle VII) says every feature starts with an integration test, and deterministic tests use fake model responses and need no API key. Write each test first and confirm it fails. Live evals (`npm run eval`) are not run.

**Organization**: Backend data first (blocks everything), then the user stories. Stories edit the same page file, so they run in order and nothing is marked [P] except where files differ.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Different files, no dependency on an unfinished task
- **[Story]**: US1 to US3

## Phase 1: Setup

- [x] T001 Run `npm test` and confirm all tests pass before any change. Record the count as the baseline.

---

## Phase 2: Foundational - the final result carries the full article (blocks all stories)

**Purpose**: `FinalResult` with full `CitedArticle` citations, built in code (spec FR-001, FR-002, FR-012, FR-013; research D1, D2, D3, D7, D8).

**⚠️ CRITICAL**: No page work starts before this is done.

### Tests first ⚠️

- [x] T002 [P] Add failing tests to `tests/unit/validation.test.ts`: `verifyResult copies the full article into each citation` (assert the citation for KB-101 equals the fake article's `category`, `lastUpdated`, `symptoms`, `errorSignatures`, `rootCause`, `resolutionSteps` and `tags` per data-model.md `CitedArticle`), `verifyResult keeps one copy of a duplicate citation` (cite KB-101 twice, assert `citations.length` is 1), and `verifyResult never uses text the model wrote for the article` (put a wrong `symptoms` in the model citation and assert the real one is returned). Run them and confirm they fail. The existing `real titles` test must still pass.
- [x] T003 [P] Add failing assertions to `tests/integration/resolve-ticket.test.ts`: the resolved result's first citation has `symptoms`, `rootCause` and `resolutionSteps` equal to the fake KB-101 article.
- [x] T004 [P] In `tests/integration/resolve-endpoint.test.ts`, switch the schema check to `FinalResultSchema` (import it from `src/core/schemas.ts`) and add an assertion that `res.body.citations[0].rootCause` is a string. Run it and confirm it fails (the schema does not exist yet).

### Implementation

- [x] T005 Add `CitedArticleSchema` and `FinalResultSchema` (and the `CitedArticle` and `FinalResult` types) to `src/core/schemas.ts` as in data-model.md, with `.describe()` on every field. `FinalResultSchema` is `ResolutionResultSchema` with `citations` replaced by `z.array(CitedArticleSchema)`. Leave `ResolutionResultSchema` untouched so the model's output shape does not change (research D2).
- [x] T006 Change `verifyResult` in `src/core/validation/result.ts` to return `FinalResult`: build each citation from the knowledge base article (map snake_case to the camelCase names in data-model.md `CitedArticle`), ignore any article text from the model, and keep one copy of a repeated `articleId`. Keep all existing checks and error messages. Confirm T002 passes.
- [x] T007 Update types and schemas that carry the result: `resolveTicket` return type and local variable in `src/core/resolve-ticket.ts`, `result` type in `src/core/batch.ts`, `outputSchema` in `src/mastra/workflows/resolve-ticket.ts` (both places) and in `evals/run.ts` (both places) to `FinalResult` and `FinalResultSchema` (research D8). Do not change `src/mastra/agents/resolver.ts` or any prompt text.
- [x] T008 Run `npm test`. Expected: T002, T003 and T004 pass and all baseline tests still pass. Run `npx tsc --noEmit` if the project has a type-check setup. Otherwise skip.

**Checkpoint**: `/resolve` returns full articles. The page still works because it only reads `articleId` and `title`.

---

## Phase 3: User Story 1 - See the full cited article (Priority: P1) 🎯 MVP

**Goal**: Each cited article is shown in full, as an expandable section, in the current layout.

**Independent Test**: Submit a ticket that cites KB-024 and check that every non-empty field shows and matches the knowledge base.

### Tests for User Story 1 ⚠️

- [x] T009 [US1] Add failing tests to `tests/integration/page.test.ts`: `the page shows the full cited article fields` (assert the page script references `symptoms`, `rootCause`, `resolutionSteps`, `errorSignatures`, `category`, `lastUpdated` and `tags`) and `the page uses details for each article` (assert `/<details|createElement\(['"]details['"]\)/` matches). Run them and confirm they fail. The existing `never uses innerHTML` test must still pass.

### Implementation for User Story 1

- [x] T010 [US1] In `src/ui/index.html`, replace the cited-articles list in `show(r)` with one `<details>` per citation (ui-contract.md "Article section fields"): the summary line shows `articleId` and `title`, the body shows `category`, `lastUpdated`, `symptoms`, `errorSignatures`, `rootCause`, numbered `resolutionSteps` and `tags` as small `.tag` pills. Leave out empty strings and empty lists. The first article is open. Use `createElement` and `textContent` only. Add styles for `.article` and `.tag`. Confirm T009 passes.

**Checkpoint**: User Story 1 works on its own.

---

## Phase 4: User Story 2 - Read the result in tabs (Priority: P1)

**Goal**: Answer, Source articles and Notes tabs, with the knowledge base date always visible.

**Independent Test**: Submit a ticket with a known fix and one with none. Check which tabs appear, the default tab and the keyboard.

### Tests for User Story 2 ⚠️

- [x] T011 [US2] Add failing tests to `tests/integration/page.test.ts`: `the page has an ARIA tablist` (assert matches for `role.*tablist`, `role.*tab\b`, `role.*tabpanel`, `aria-selected` and `aria-controls`), `the page supports arrow, Home and End keys on tabs` (assert matches for `ArrowRight`, `ArrowLeft`, `Home` and `End`), and `the page marks a saved-copy notice on the Notes tab` (assert `/Notes/` and a `stale` or `knowledgeBaseStale` reference inside tab building code, plus the class `tab-dot`). Run them and confirm they fail.

### Implementation for User Story 2

- [x] T012 [US2] In `src/ui/index.html`, add the tab styles (`.tabs`, `.tab`, selected state, focus-visible, `.tab-dot`, `.tabpanel`) in the existing light style.
- [x] T013 [US2] In `src/ui/index.html`, build the result as tabs in `show(r)` (ui-contract.md "Tabs"): Answer always (summary card with pills, numbered steps), Source articles only when `citations` is not empty (the `<details>` from T010), Notes only when there is a `triage`, `missingInformation` or `knowledgeBaseStale` (triage keeps its "not from the knowledge base" label, the saved-copy notice is inside, and a `.tab-dot` sits on the tab when stale). The `Based on the knowledge base as of …` line moves to a footer outside the panels. Each new result starts on the Answer tab. Reuse `el` and `card`. Confirm the tab-structure tests from T011 pass.
- [x] T014 [US2] In `src/ui/index.html`, add the tab behaviour as a `selectTab(index)` function and a `keydown` handler on the tab strip: click selects, Left and Right arrows move and select (wrapping), Home and End jump to the first and last tab. Use roving `tabindex` (0 on the selected tab, -1 on the others) and update `aria-selected` and `hidden` on the panels. Confirm all T011 tests pass.

**Checkpoint**: User Stories 1 and 2 both work.

---

## Phase 5: User Story 3 - Tabs and articles work everywhere (Priority: P2)

**Goal**: Narrow screens, keyboard and screen reader behave well.

**Independent Test**: View a long article result at about 375px and use the keyboard only.

### Tests for User Story 3 ⚠️

- [x] T015 [US3] Add failing tests to `tests/integration/page.test.ts`: `the page names each panel from its tab` (assert `aria-labelledby`) and `the page lets the tab strip scroll instead of the page` (assert `overflow-x` appears in the CSS for `.tabs`). Run them and confirm they fail.

### Implementation for User Story 3

- [x] T016 [US3] In `src/ui/index.html`, set `aria-labelledby` on each panel, make `.tabs` scroll horizontally inside itself on narrow screens (`overflow-x: auto`), keep `overflow-wrap: anywhere` on article text, and check the layout at about 375px in an iframe. Fix any sideways page scroll. Confirm T015 passes.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T017 [P] Update `specs/001-ticket-resolution/contracts/interfaces.md` and `specs/001-ticket-resolution/data-model.md` so `citations` shows the full article, with a note that it was changed by `003-tabbed-results`.
- [x] T018 [P] Update `docs/design.md` where it describes the result and the verify step (line about cited article IDs) to say verify also copies the article text from the knowledge base.
- [x] T019 Run `npm test`. Expected: every test passes, including all new ones and the baseline from T001.
- [ ] T020 Run the manual checklist in `specs/003-tabbed-results/quickstart.md` with `npm run dev`. Scenarios that need the real model use the owner's key, so ask the owner before submitting real tickets. Check at least: full article, no known fix, keyboard, narrow width and the CLI output shape using a fake or small file only if no key is available.
- [x] T021 Add decisions D1 to D9 from `specs/003-tabbed-results/research.md` as one entry in `specs/001-ticket-resolution/decisions.md` (constitution principle V), in that file's existing format.
- [ ] T022 Ask the owner for approval, then commit the changed source, tests and `specs/003-tabbed-results/`, plus the docs from T017, T018 and T021. Show the exact file list and message first. Do not commit until the owner says yes.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 → Polish.
- In Phase 2, T002, T003 and T004 touch different test files and can run in parallel. T005 comes before T006 and T007. T006 and T007 touch different files but T007 uses the types from T005. T008 comes last.
- US1, US2 and US3 all edit `src/ui/index.html` and `tests/integration/page.test.ts`, so they run in order.
- T017 and T018 touch different files and can run in parallel.
- Within each story: the test task first (must fail), then the implementation.

## Implementation Strategy

- **MVP**: Phases 1 to 3 (T001 to T010). The full cited article is visible in the current layout.
- Then add the tabs (US2) and the narrow-screen and accessibility polish (US3).
- Stop after each checkpoint, run `npm test`, and look at the page.

## Notes

- Never use `innerHTML`. The existing test pins it.
- The model prompt, the resolver agent and retrieval must not change. If a task seems to need that, stop and ask.
- No live evals and no real tickets are run without the owner's go-ahead.
