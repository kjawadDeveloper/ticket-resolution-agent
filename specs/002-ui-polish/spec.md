# Feature Specification: UI Polish

**Feature Branch**: `002-ui-polish`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "The UI of the ticket resolver looks like an amateur made it. It should have an AI look: light, minimal and polished."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Paste a ticket on a page that looks professional (Priority: P1)

A support engineer opens the page and sees a clean, light, well-spaced layout with a clear title and a short line saying what to do. They paste a ticket into a roomy input area and submit it with a clearly visible primary button, or with a keyboard shortcut.

**Why this priority**: The input screen is the first thing every user and reviewer sees. It sets the impression of the whole product.

**Independent Test**: Open the page with no ticket. Check that the title, instruction, input area and button are visible and styled consistently. Paste text and submit with the button, then again with the keyboard shortcut. Both start processing.

**Acceptance Scenarios**:

1. **Given** the page is open, **When** the user looks at it, **Then** they see a title, a one-line instruction, a ticket input area and a Process button in a consistent light theme with a single accent colour.
2. **Given** the user is typing in the input area, **When** it has focus, **Then** the focus is clearly visible.
3. **Given** ticket text is entered, **When** the user presses Ctrl+Enter (or Cmd+Enter), **Then** the ticket is submitted exactly as if the button were pressed.
4. **Given** the input area is empty, **When** the user submits, **Then** they see a friendly message asking them to paste a ticket first.

---

### User Story 2 - Read the result at a glance (Priority: P1)

After submitting, the user sees the outcome organised into clearly separated sections: the problem summary, the outcome and confidence level shown as colour-coded labels, the cited articles, the resolution steps, any triage note, and anything that is missing.

**Why this priority**: Reading the result quickly and trusting it is the purpose of the tool. Grounded answers and honest uncertainty must be easy to see.

**Independent Test**: Submit one ticket that has a known fix and one that has no known fix. Each shows its sections and labels. Empty sections do not appear.

**Acceptance Scenarios**:

1. **Given** a ticket with a known fix, **When** the result appears, **Then** the summary, a "resolved" label, a confidence label, the cited articles and the numbered steps are shown in separate sections.
2. **Given** a ticket with no known fix, **When** the result appears, **Then** a "no known fix" label is shown and sections that have no content (articles, steps) are not shown.
3. **Given** a result that includes a triage note, **When** it is shown, **Then** the note is clearly marked as not coming from the knowledge base.
4. **Given** any result, **When** it is shown, **Then** the date of the knowledge base the answer is based on is shown.
5. **Given** the knowledge base could not be refreshed, **When** the result appears, **Then** a clear but unobtrusive notice says a saved copy was used.

---

### User Story 3 - Clear feedback while waiting and when something fails (Priority: P2)

While a ticket is being processed, the user sees a subtle loading indicator and cannot accidentally submit the same ticket twice. If something goes wrong, they see a clear, friendly error message and can try again.

**Why this priority**: Processing takes a while. Without feedback the page feels broken.

**Independent Test**: Submit a ticket and check the loading state and the disabled button. Stop the server, submit again and check the error message. Start the server again and check that submitting works.

**Acceptance Scenarios**:

1. **Given** a ticket is being processed, **When** the user looks at the page, **Then** a loading indicator is shown and the Process button is disabled.
2. **Given** the server cannot be reached or returns an error, **When** processing ends, **Then** a clear error message is shown and the button works again.

---

### User Story 4 - Works on small screens (Priority: P3)

The page is readable and usable on a narrow screen (about 375px wide) without sideways scrolling.

**Why this priority**: Nice to have for reviewers who open it on a phone or a narrow window.

**Independent Test**: View the page at 375px width with a result shown. Nothing overflows or needs horizontal scrolling.

**Acceptance Scenarios**:

1. **Given** a narrow screen, **When** a result with long text is shown, **Then** the text wraps and the page does not scroll sideways.

---

### Edge Cases

- An outcome or confidence value the page does not recognise is still shown, in a neutral label, and does not break the page.
- Very long unbroken text (for example a long error line or URL) in a result wraps inside its section.
- Pressing the submit button or shortcut repeatedly sends only one request at a time.
- Text from tickets or model output is always shown as plain text and never interpreted as markup.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The page MUST use a light, minimal visual style with one accent colour, consistent spacing and readable type.
- **FR-002**: The page MUST show a title, a one-line instruction, a ticket input area and a Process button.
- **FR-003**: Users MUST be able to submit with the Process button or with Ctrl+Enter / Cmd+Enter.
- **FR-004**: The page MUST show the outcome and the confidence level as distinct, colour-coded labels, with a neutral style for unknown values.
- **FR-005**: The page MUST show the summary, cited articles, steps, triage note and missing information in separate sections, and MUST omit sections with no content.
- **FR-006**: The triage note MUST be labelled as not coming from the knowledge base.
- **FR-007**: The page MUST show the date of the knowledge base used, and a notice when a saved copy was used.
- **FR-008**: The page MUST show a loading indicator while processing and MUST prevent a second submission until the first finishes.
- **FR-009**: The page MUST show friendly error messages for an empty ticket, an unreachable server and a server error.
- **FR-010**: The page MUST remain usable at about 375px width with no horizontal scrolling.
- **FR-011**: The page MUST show all ticket and model text as plain text.
- **FR-012**: The change MUST NOT alter what the system returns or how a ticket is processed, only how the page looks and behaves. It keeps satisfying FR-011 and FR-012 of the ticket-resolution spec (`specs/001-ticket-resolution/spec.md`).

### Key Entities

- **Result**: What the page shows for one ticket: summary, outcome, confidence, cited articles, steps, optional triage note, missing information, knowledge base date and whether a saved copy was used. It is unchanged from the ticket-resolution feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user can paste a ticket and submit it within 10 seconds of opening the page, with no instructions beyond what is on the page.
- **SC-002**: In a result, the outcome, the confidence and the cited articles can each be found without scrolling on a standard desktop screen.
- **SC-003**: Every result state (resolved, no known fix, stale knowledge base, empty ticket, error, loading) looks intentional, with no unstyled default elements.
- **SC-004**: The page has no horizontal scrolling at 375px width in any state.
- **SC-005**: The existing page checks still pass, and a new check confirms ticket and model text is never inserted as markup.

## Assumptions

- The look is light and minimal, with subtle "AI" touches such as a small sparkle mark and a soft shimmer loading state. No dark mode, chat layout or heavy gradients (chosen by the owner).
- The page stays a single self-contained page that needs no build step and adds no dependencies, per the project constitution.
- Outcomes are `resolved` and `no-known-fix`. Confidence levels are `high`, `medium` and `low`.
- The Mastra Studio UI is out of scope. Only the custom page changes.
- The response from the server is unchanged.
