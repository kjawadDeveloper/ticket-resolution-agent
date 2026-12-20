# Feature Specification: Architecture Diagram with Tradeoffs

**Feature Branch**: `004-architecture-diagram`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Create an architecture diagram, with a tab on the tradeoffs we chose. It should be a standalone file."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See how the system fits together (Priority: P1)

A reviewer opens one file and sees a diagram of the system: where a ticket comes in, the four processing stages in order (Extract, Retrieve, Resolve, Verify), the knowledge base and its saved copy, the result that comes back, and the manual evaluation that sits outside the normal flow. Each stage says what it does, whether a model or plain code does it, and which recorded decisions it comes from.

**Why this priority**: The diagram is the point of the feature. It lets a reviewer understand the design in under a minute.

**Independent Test**: Open the file with no network. The Architecture tab shows the diagram with all stages, the knowledge base, the saved copy, the result and the evaluation box.

**Acceptance Scenarios**:

1. **Given** the file is opened, **When** it loads, **Then** the Architecture tab is selected and shows the diagram.
2. **Given** the diagram, **When** a reviewer reads it, **Then** they can tell which stages use a model and which are plain code.
3. **Given** the diagram, **When** a reviewer reads a stage, **Then** it shows the decision numbers that explain it (for example D8, D37).
4. **Given** the diagram, **When** a reviewer follows the arrows, **Then** they see a ticket enter, pass through the four stages in order, and a result return to the user.
5. **Given** the knowledge base, **When** a reviewer follows its arrows, **Then** they see it feed Retrieve and Verify through the saved copy.

---

### User Story 2 - Read the tradeoffs we chose (Priority: P1)

A Tradeoffs tab lists each design area with what was chosen, what was rejected and what the choice costs, followed by what would change in production.

**Why this priority**: The design document is graded as carefully as the code (constitution principle V). The tradeoffs are the reasoning behind the diagram.

**Independent Test**: Switch to the Tradeoffs tab and compare each row with `docs/design.md` and the decision log.

**Acceptance Scenarios**:

1. **Given** the file is open, **When** the reviewer selects the Tradeoffs tab, **Then** they see a table with area, chosen, rejected and tradeoff for every decision area listed in `docs/design.md`, plus the full cited articles and tabbed results.
2. **Given** the table, **When** a reviewer reads a row, **Then** it names the decision number it comes from.
3. **Given** the Tradeoffs tab, **When** the reviewer scrolls down, **Then** they see the "what changes in production" list.
4. **Given** the tabs, **When** the reviewer uses the arrow keys, Home and End, **Then** selection moves between the tabs.

---

### User Story 3 - Works as a single file, anywhere (Priority: P2)

The file opens by double-click, with no server, no network, no libraries and no build. It reads well on a narrow screen and with a screen reader.

**Why this priority**: A reviewer should be able to open it from the repository or from an email attachment.

**Independent Test**: Open the file offline in a browser, then at about 375px width, and check the tabs and the diagram.

**Acceptance Scenarios**:

1. **Given** no network, **When** the file is opened, **Then** everything renders.
2. **Given** a narrow screen, **When** the diagram is shown, **Then** it scales down or scrolls inside its own area and the page does not scroll sideways.
3. **Given** a screen reader, **When** the diagram is reached, **Then** a text description gives the same flow in words.

---

---

### User Story 4 - See hybrid retrieval against sending everything (Priority: P1)

A Performance tab compares the two ways of feeding articles to the model that were measured: hybrid retrieval (the top 4 articles) and all 27 articles in the prompt. It shows that accuracy is the same and what it costs in tokens and money, with the caveats stated plainly.

**Why this priority**: It is the evidence behind the retrieval decision (D10, D16) and the measured-not-assumed principle.

**Independent Test**: Open the Performance tab and compare every number with `docs/design.md` (D36, D39).

**Acceptance Scenarios**:

1. **Given** the file is open, **When** the reviewer selects the Performance tab, **Then** they see accuracy for both modes on the three scorers, resolve-step input tokens, and cost for 37 tickets and per ticket.
2. **Given** the cost and token figures, **When** the reviewer looks at them, **Then** each is shown as a bar scaled against the other mode, so the difference is visible without reading numbers.
3. **Given** the tab, **When** the reviewer reads the notes, **Then** it says the two modes tie on accuracy, that the set cannot separate them, that it is one run, and that latency was not measured per mode.

---

### User Story 5 - Check the work against the requirements (Priority: P1)

A Requirements tab lists each requirement of the original brief, in the project's own neutral words, with a status (achieved or open check), how it was achieved, and where to find the evidence (decision numbers, files, tests, measured results). Open items are shown honestly.

**Why this priority**: A reviewer can see in one place what was asked, what was delivered and how, without reading every document.

**Independent Test**: Open the Requirements tab, and check each row's evidence against the repository.

**Acceptance Scenarios**:

1. **Given** the file is open, **When** the reviewer selects the Requirements tab, **Then** they see a summary count and one row per requirement with status, how it was achieved and where the evidence is.
2. **Given** a requirement with something still unchecked, **When** it is shown, **Then** it has an "Open check" status that says exactly what is open.
3. **Given** a file path in the evidence, **When** the reviewer looks for it, **Then** it exists in the repository.
4. **Given** the tab, **When** it is read, **Then** it does not name the company that supplied the tickets, the knowledge base address, or say where the task came from.

### Edge Cases

- A decision number cited in the file must exist in the decision log. A wrong number is a defect.
- The file must not claim anything the design documents do not say.
- The file must not name the company that supplied the tickets or the task's origin (constitution, Technology Constraints).
- The file must not contain secrets, the knowledge base address or the API key (constitution principle IX).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The deliverable MUST be one self-contained file, `docs/architecture.html`, that works when opened directly from disk.
- **FR-002**: The file MUST NOT load anything from the network (no external scripts, styles, fonts, images or diagram libraries).
- **FR-003**: The file MUST have four tabs, Architecture, Tradeoffs, Performance and Requirements, using the accessible tab pattern and keyboard navigation, with Architecture selected first.
- **FR-004**: The diagram MUST show: the ticket entry points (page and command line), the `POST /resolve` route, the four stages in order, the knowledge base source, its saved copy with embeddings, the result, and the manual evaluation as a separate, clearly optional part.
- **FR-005**: Each stage MUST say whether it uses a model or plain code, summarise what it does, and cite its decision numbers.
- **FR-006**: The diagram MUST show that Verify copies the full article text from the knowledge base and that the model never writes it.
- **FR-007**: The diagram MUST come with a text description of the same flow for assistive technology.
- **FR-008**: The Tradeoffs tab MUST list every row of the decisions table in `docs/design.md`, plus the full-cited-articles and tabbed-results decisions, each with area, chosen, rejected, tradeoff and decision number.
- **FR-009**: The Tradeoffs tab MUST list the "what changes in production" items from `docs/design.md`.
- **FR-010**: Every decision number in the file MUST exist in `specs/001-ticket-resolution/decisions.md`.
- **FR-011**: The look MUST match the ticket page (light, minimal, one indigo accent) and stay usable at about 375px with no sideways page scrolling.
- **FR-013**: The Performance tab MUST compare hybrid retrieval with all articles in the prompt: accuracy on the three scorers, resolve input tokens, cost for 37 tickets and cost per ticket, using only the numbers in `docs/design.md`, with bars scaled against each other and the caveats from the design document.
- **FR-014**: The Requirements tab MUST list each requirement of the original brief (the task, the technical requirements, the provided data, the design document and the submission), with a status, how it was achieved and the evidence. It MUST state open items honestly, MUST use only facts that are true of the repository, and MUST NOT name the company that supplied the tickets, give the knowledge base address or say where the task came from (constitution, Technology Constraints and principle IX).
- **FR-012**: `docs/design.md` and the README MUST link to the file, and `docs/design.md` MUST state the correct range of decisions.

### Key Entities

- **Stage**: One step of the workflow, with a name, who does it (model or code), a summary and decision numbers.
- **Tradeoff row**: An area, what was chosen, what was rejected, what it costs and a decision number.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A reviewer can name the four stages in order and say which ones use a model after looking at the diagram for under a minute.
- **SC-002**: The file works with the network off and makes zero external requests.
- **SC-003**: 100% of decision numbers in the file exist in the decision log, and 100% of the rows in the `docs/design.md` decisions table appear on the Tradeoffs tab.
- **SC-004**: No horizontal page scrolling at 375px width in either tab.
- **SC-006**: Every number on the Performance tab also appears in `docs/design.md`.
- **SC-007**: Every file path in the Requirements tab exists in the repository, and every requirement row has a status.
- **SC-005**: All tabs are reachable and selectable with the keyboard alone.

## Assumptions

- The diagram is hand-written inline SVG (chosen by the owner). A diagram library from a CDN was rejected because it needs the network and adds a dependency.
- The content comes only from `docs/design.md` and `specs/001-ticket-resolution/decisions.md`. Nothing new is invented.
- The file is documentation and is not served by the app.
- Checks are text-based, like the page tests, plus a manual look in a browser.
