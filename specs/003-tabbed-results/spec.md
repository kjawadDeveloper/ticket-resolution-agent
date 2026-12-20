# Feature Specification: Tabbed Results with Full Cited Articles

**Feature Branch**: `003-tabbed-results`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Show the full data of each cited article (for example KB-024, 'Full table copy hangs for days and fails without an error message') and make the result easier to read with a tab-based layout."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the full cited article (Priority: P1)

A support engineer gets a result that cites one or more knowledge base articles. They open the source articles and read each article in full: its title and ID, category, last updated date, symptoms, error signatures, root cause, resolution steps and tags. They can check the proposed fix against the original article without leaving the page.

**Why this priority**: The tool's promise is grounded answers. Showing the exact source text lets the engineer verify the answer before acting on a production failure.

**Independent Test**: Submit a ticket that cites a known article (for example KB-024). Open the source article view and check that every article field is shown and matches the knowledge base.

**Acceptance Scenarios**:

1. **Given** a result that cites an article, **When** the engineer opens the source article view, **Then** they see that article's ID, title, category, last updated date, symptoms, error signatures, root cause, resolution steps and tags.
2. **Given** a result that cites several articles, **When** the engineer opens the source article view, **Then** each article is shown as its own expandable section and can be opened or closed independently.
3. **Given** an article field is empty (for example no error signatures), **When** the article is shown, **Then** that field is left out and nothing says "undefined" or "null".
4. **Given** an article is shown, **When** the engineer compares it with the knowledge base, **Then** the text is exactly the knowledge base text and was never written or changed by the model.

---

### User Story 2 - Read the result in tabs (Priority: P1)

The result is split into tabs so the engineer sees one thing at a time: an **Answer** tab (summary, outcome and confidence labels, resolution steps), a **Source articles** tab (the full cited articles) and a **Notes** tab (the triage note, what is missing, the knowledge base date and the saved-copy notice). The Answer tab is open first.

**Why this priority**: With the full articles added, a single long page becomes hard to scan. Tabs keep the answer first and the evidence one click away.

**Independent Test**: Submit one ticket with a known fix and one with none. The first result shows Answer and Source articles (and Notes when it has content). The second shows Answer and Notes. Switch between tabs with the mouse and the keyboard.

**Acceptance Scenarios**:

1. **Given** a new result, **When** it appears, **Then** the Answer tab is selected and shows the summary, the outcome and confidence labels and the resolution steps.
2. **Given** a result with no citations (no known fix), **When** it appears, **Then** there is no Source articles tab.
3. **Given** a result with no triage note, no missing information and no saved-copy notice, **When** it appears, **Then** there is no Notes tab, but the knowledge base date is still visible somewhere on the result.
4. **Given** the tabs are shown, **When** the engineer uses the arrow keys, Home and End, **Then** focus and selection move between the tabs, and the selected tab is visibly marked.
5. **Given** the engineer submits another ticket, **When** the new result appears, **Then** it starts on the Answer tab again.
6. **Given** a result has a saved-copy notice, **When** it appears, **Then** the Notes tab shows a visible marker so the notice is not missed.

---

### User Story 3 - Tabs and articles work everywhere (Priority: P2)

Tabs work on narrow screens, with a keyboard and with a screen reader. Long article text wraps and never scrolls the page sideways.

**Why this priority**: It protects the polish from the previous feature on small screens and for all users.

**Independent Test**: View a result with a long article at about 375px width and move through the tabs with the keyboard only.

**Acceptance Scenarios**:

1. **Given** a narrow screen, **When** the tabs are shown, **Then** all tabs are reachable without sideways scrolling of the page.
2. **Given** a screen reader, **When** the tabs are used, **Then** the tabs and their panels are announced as tabs and panels, with the selected state.
3. **Given** very long unbroken text in an article, **When** it is shown, **Then** it wraps inside its section.

---

### Edge Cases

- A cited article that is not in the knowledge base is still rejected, as before. The result is an error, not a partial answer.
- An unknown outcome or confidence value still shows in a neutral label.
- Article text is always shown as plain text and never as markup.
- A result that cites the same article twice shows it once.
- A result with one citation opens that article by default. With several, they start closed except the first.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each cited article in a result MUST include its full knowledge base content: ID, title, category, last updated date, symptoms, error signatures, root cause, resolution steps and tags.
- **FR-002**: The article content MUST be copied from the knowledge base by the system and MUST NOT be produced or altered by the model.
- **FR-003**: The page MUST show each cited article in full in a Source articles tab, as an expandable section per article, leaving out empty fields.
- **FR-004**: The result MUST be shown in tabs: Answer, Source articles and Notes.
- **FR-005**: The Answer tab MUST be selected first for every new result and MUST contain the summary, outcome and confidence labels and the resolution steps.
- **FR-006**: The Source articles tab MUST appear only when the result has citations. The Notes tab MUST appear only when there is a triage note, missing information or a saved-copy notice.
- **FR-007**: The knowledge base date MUST always be visible on a result, whichever tab is selected.
- **FR-008**: A saved-copy notice MUST be marked on the Notes tab itself so it is visible before the tab is opened.
- **FR-009**: The tabs MUST work with the keyboard (arrow keys, Home, End) and expose tab and panel roles with the selected state to assistive technology.
- **FR-010**: The tabs and articles MUST stay usable at about 375px width with no horizontal scrolling of the page.
- **FR-011**: All article, ticket and model text MUST be shown as plain text.
- **FR-012**: The existing result fields (summary, outcome, confidence, steps, triage, missing information, knowledge base date and saved-copy flag) and the rule that every cited article must exist in the knowledge base MUST keep working. Each citation still carries its `articleId` and `title`.
- **FR-013**: Batch and command-line results, and the evals, MUST keep working with the richer citations.

### Key Entities

- **Cited article**: An article the answer is based on. Carries the article's ID, title, category, last updated date, symptoms, error signatures, root cause, resolution steps and tags, exactly as in the knowledge base.
- **Result**: As before, but each citation is a full cited article.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every cited article, 100% of its knowledge base fields appear on the page with identical text.
- **SC-002**: An engineer can get from the answer to the full source article in one click.
- **SC-003**: No tab is shown without content, and no result shows empty or "undefined" text.
- **SC-004**: Every tab can be reached and selected with the keyboard alone.
- **SC-005**: No horizontal page scrolling at 375px width in any tab.
- **SC-006**: All existing tests keep passing, and no live evaluation score changes, because the model is not asked to do anything new.

## Assumptions

- The tab layout is: Answer, Source articles, Notes (chosen by the owner). A tab per article was considered and rejected because it gets crowded with several citations.
- The full article data is added by the system when it checks the answer, so no extra request or endpoint is needed (chosen by the owner).
- This changes the shape of each citation in the response, so the interface contracts of the ticket-resolution feature are updated by this feature.
- The look stays as built in `002-ui-polish` (light, minimal, one accent colour).
- The knowledge base date and the saved-copy notice already exist and only move into the new layout.
- The model prompt and retrieval are unchanged, so live evals do not need to be rerun to prove model behaviour.
