# Implementation Plan: Architecture Diagram with Tradeoffs

**Branch**: `004-architecture-diagram` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

## Summary

One self-contained file, `docs/architecture.html`, with two tabs. Architecture shows a hand-written inline SVG of the system, with a text description beside it. Tradeoffs shows the decisions table and the production changes from `docs/design.md`. No network, no libraries, no build. Text-based tests guard the structure and the decision numbers.

## Technical Context

**Language/Version**: HTML, CSS, inline SVG and a few lines of browser JavaScript (tabs only). Tests in TypeScript on Node.js >= 22.18.

**Primary Dependencies**: None.

**Storage**: N/A

**Testing**: `node --test` (`npm test`). A new `tests/integration/architecture.test.ts` reads the file as text and checks it against `docs/design.md` and the decision log.

**Target Platform**: Any modern browser, opened from disk.

**Project Type**: Documentation artifact inside a web-service repo.

**Performance Goals**: N/A (static file).

**Constraints**: No external requests. No company or task-origin names. No secrets or knowledge base address. Text inserted by script uses `textContent` (the file has little script, but the same rule holds).

**Scale/Scope**: One file, about 10 stage and component boxes, about 12 tradeoff rows.

## Constitution Check

| Principle | Status |
|-----------|--------|
| I to IV, VI, IX | Not affected. No runtime change. Principle IX is covered by a test that looks for secrets and the knowledge base address. |
| V. Decisions Are Written Down | Pass. The file shows the decisions. The new choices (SVG, single file) go into the decision log as D42. |
| VII. Integration Tests First | Pass. The text-based test is written first and must fail. Live evals are untouched. |
| VIII. Few Dependencies | Pass. No Mermaid, no CDN, no packages. |
| Technology: Neutrality | Pass. A test checks the file does not name the supplier or the task's origin. |
| Technology: UI | Pass. The ticket page is unchanged. This is documentation. |

**Post-design re-check**: Pass, no violations.

## Project Structure

### Documentation (this feature)

```text
specs/004-architecture-diagram/
├── plan.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md
```

No `research.md`, `data-model.md` or `contracts/`: there are no unknowns, no data and no interfaces. The only choice (SVG against Mermaid or HTML boxes) is recorded below and in D42.

### Source Code (repository root)

```text
docs/architecture.html                      # new: the deliverable
docs/design.md                              # modified: link, correct decision range
README.md                                   # modified: link
tests/integration/architecture.test.ts      # new: text-based checks
specs/001-ticket-resolution/decisions.md    # modified: D42
```

**Structure Decision**: Keep it a single file in `docs/` next to `design.md`. It is not served by the app, so `src/` and the Mastra routes are untouched.

## Design Decisions

- **Hand-written inline SVG** (chosen by the owner). Rejected: Mermaid from a CDN (needs network, external dependency), HTML and CSS boxes (crude arrows).
- **Layout**: the knowledge base source and saved copy on top, a left-to-right workflow container with the four stages in the middle, the result and the manual evaluation at the bottom. Model stages use the indigo tint and code stages use white, with a small legend.
- **Tabs**: the same ARIA tabs pattern as the ticket page (`tablist`, `tab`, `tabpanel`, arrows, Home, End).
- **Accessibility**: the SVG has `role="img"` with `aria-labelledby` (title and description), and a numbered text version of the flow sits under it.
- **Narrow screens**: the SVG scales with the page (`viewBox`, `width: 100%`) inside a box that scrolls on its own if needed. The tradeoffs table scrolls inside its own wrapper.
- **Drift guard**: a test checks that every `D<number>` in the file exists in the decision log and that every area in the `docs/design.md` decisions table appears in the file.

## Complexity Tracking

No constitution violations. Nothing to justify.
