---

description: "Task list for UI Polish"
---

# Tasks: UI Polish

**Input**: Design documents from `/specs/002-ui-polish/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Required. The constitution (principle VII) says every feature starts with an integration test. The page tests read the HTML as text, so they need no API key. Write each test first and confirm it fails.

**Organization**: Tasks are grouped by user story. All stories edit the same two files (`src/ui/index.html` and `tests/integration/page.test.ts`), so no task is marked [P] and the stories are done in order.

## Format: `[ID] [Story] Description`

- **[Story]**: Which user story the task belongs to (US1 to US4)
- Test command for every step: `node --test tests/integration/page.test.ts`

## Phase 1: Setup

**Purpose**: Confirm the starting point

- [x] T001 Run `npm test` and confirm all existing tests pass before any change. Record the result as the baseline.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The shared look every story builds on

**⚠️ CRITICAL**: Complete before any user story.

- [x] T002 Add a failing test `the page has a mobile breakpoint` to `tests/integration/page.test.ts` that asserts `/@media\s*\(max-width/` matches, and a test `the page never uses innerHTML` that asserts `/innerHTML/` does not match. Run them and confirm the mobile test fails (the innerHTML test already passes and pins the rule).
- [x] T003 Replace the `<style>` block in `src/ui/index.html` with the shared design tokens and base styles (decision D1, D3): CSS variables (page grey, white card, indigo accent, text, muted text, borders, radius), system font stack, centred column about 44rem wide, and a `@media (max-width: 600px)` block that reduces padding. Keep all existing element ids and the script untouched in this task. Confirm T002's tests pass.

**Checkpoint**: Page still works with the new base look.

---

## Phase 3: User Story 1 - Paste a ticket on a polished page (Priority: P1) 🎯 MVP

**Goal**: A professional input screen with a keyboard shortcut and a friendly empty-ticket message.

**Independent Test**: Open the page with no ticket, check the layout, submit with the button and with Ctrl/Cmd+Enter, and submit empty.

### Tests for User Story 1 ⚠️

- [x] T004 [US1] Add failing tests to `tests/integration/page.test.ts`: `the page submits on Ctrl or Cmd plus Enter` (assert `/ctrlKey\s*\|\|\s*\w+\.metaKey/` matches) and `the textarea has an accessible label` (assert a `<label` with `for="ticket"` or an `aria-label` on the textarea). Run and confirm both fail.

### Implementation for User Story 1

- [x] T005 [US1] In `src/ui/index.html`, add the header (✦ mark, title, one-line subtitle), wrap the textarea and button in an input card, add the label, and style the textarea focus ring and the primary Process button (hover, focus-visible). Keep `<button id="process">Process</button>` exactly (contract).
- [x] T006 [US1] In the script in `src/ui/index.html`, move the click handler into a `submit()` function and call it from a `keydown` listener on the textarea when `(e.ctrlKey || e.metaKey) && e.key === 'Enter'`. Show the empty-ticket message as a styled `.error` banner. Confirm T004's tests pass.

**Checkpoint**: User Story 1 is complete and testable on its own.

---

## Phase 4: User Story 2 - Read the result at a glance (Priority: P1)

**Goal**: Results as separate cards with colour-coded pills, a labelled triage note, the knowledge-base date and the stale notice.

**Independent Test**: Submit one ticket with a known fix and one with none. Each shows the right sections and pills. Empty sections are hidden.

### Tests for User Story 2 ⚠️

- [x] T007 [US2] Add failing tests to `tests/integration/page.test.ts`: `the page has pill styles for both outcomes and all confidences` (assert matches for `pill-resolved`, `pill-no-known-fix`, `pill-high`, `pill-medium`, `pill-low`) and `the page labels the triage note as not from the knowledge base` (assert `/not from the knowledge base/i` matches). Run and confirm the pill test fails.

### Implementation for User Story 2

- [x] T008 [US2] In the `<style>` block of `src/ui/index.html`, add the result card styles, a neutral `.pill` base, `.pill-resolved` and `.pill-high` green, `.pill-no-known-fix` and `.pill-medium` amber, `.pill-low` red (decision D5, values from data-model.md `Result.outcome` and `Result.confidence`), the `.notice` amber banner, and `overflow-wrap: anywhere` on result text.
- [x] T009 [US2] Rewrite `show(r)` in `src/ui/index.html` (decision D4, contract ui-contract.md): a summary card with the outcome and confidence pills (class `pill pill-<value>` only for the five known values, otherwise `pill` alone, text is the raw value), then one card per non-empty `citations`, `steps` (numbered), `triage` (label "Triage note (not from the knowledge base)") and `missingInformation`, then the footer `Based on the knowledge base as of …` and the saved-copy notice when `knowledgeBaseStale`. Use `createElement` and `textContent` only. Confirm T007's tests pass and `/Based on the knowledge base as of/` and `/knowledgeBaseStale/` still match.

**Checkpoint**: User Stories 1 and 2 both work.

---

## Phase 5: User Story 3 - Feedback while waiting and on failure (Priority: P2)

**Goal**: A loading state, no double submission, and clear errors.

**Independent Test**: Submit and watch the loading state and the disabled button. Stop the server, submit, see the error, restart and submit again.

### Tests for User Story 3 ⚠️

- [x] T010 [US3] Add failing tests to `tests/integration/page.test.ts`: `the page disables the button while a request is running` (assert `/disabled\s*=\s*true/` and `/disabled\s*=\s*false/` match) and `the page has a loading skeleton style` (assert `/\.skeleton/` matches). Run and confirm both fail.

### Implementation for User Story 3

- [x] T011 [US3] In `src/ui/index.html`, add `.skeleton` shimmer styles (with a `prefers-reduced-motion` fallback, decision D6) and render a few skeleton blocks in `#result` while waiting instead of "Working...".
- [x] T012 [US3] In `submit()` in `src/ui/index.html`, set `button.disabled = true` before the fetch and `button.disabled = false` in a `finally`. Make `showError` render a `.error` banner for the empty ticket, server error (`data.error` or a generic message) and unreachable server cases. Confirm T010's tests pass.

**Checkpoint**: User Stories 1 to 3 work.

---

## Phase 6: User Story 4 - Works on small screens (Priority: P3)

**Goal**: No horizontal scroll at about 375px in any state.

**Independent Test**: View every state at 375px width.

- [x] T013 [US4] Review the result, banner and input styles in `src/ui/index.html` at 375px width. Fix any overflow (long unbroken text, pills that do not wrap, textarea width) so no state scrolls sideways. The `@media` rule from T003 is the base. No new test, as the page tests cannot measure layout. This is covered by the manual check in T015.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [x] T014 Run `npm test`. Expected: every test passes, including all new page tests and every test from the baseline in T001.
- [x] T015 Run the manual visual checklist in `specs/002-ui-polish/quickstart.md` with `npm run dev`: empty, empty submit, loading, resolved, no known fix, triage note, stale, error, shortcut and 375px width.
- [x] T016 Add the UI decisions D1 to D8 from `specs/002-ui-polish/research.md` as an entry in `specs/001-ticket-resolution/decisions.md` (constitution principle V), following that file's existing format.
- [x] T017 Ask the owner for approval, then commit `src/ui/index.html`, `tests/integration/page.test.ts`, `specs/002-ui-polish/` and `specs/001-ticket-resolution/decisions.md`. Do not commit until the owner says yes (constitution, Development Workflow).

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 → US4 → Polish. All stories touch the same two files, so they run in order and nothing runs in parallel.
- Within each story: the test task first (must fail), then the implementation tasks.
- US2 needs the base styles from T003. US3 reuses the `.error` banner from T006 and T008.

## Implementation Strategy

- **MVP**: Phases 1 to 3 give the polished input screen, but the results would still be the old look, so the real MVP is Phases 1 to 4 (US1 and US2, both P1).
- Then add US3 (feedback), US4 (mobile) and the polish steps.
- Stop after each checkpoint, run the page tests, and look at the page in the browser.

## Notes

- A test file edit and its page edit are separate tasks so the test can be seen failing first.
- Never use `innerHTML`. A test pins this (T002).
- Do not change `/resolve` or anything outside the two source files.
