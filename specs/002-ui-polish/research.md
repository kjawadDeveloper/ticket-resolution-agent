# Research: UI Polish

No unknowns remained in the Technical Context. These are the design decisions, recorded per constitution principle V.

## D1. Visual direction

- **Decision**: Light, minimal and polished. White cards on a soft grey page, one indigo accent, system font stack, a small ✦ mark in the header.
- **Rationale**: Chosen by the owner. It is readable, low risk and gives a modern "AI product" feel without effects.
- **Alternatives considered**: Dark glass with gradients (strongest AI look, but contrast risk). Chat-style layout (misleading for a one-ticket tool, bigger rewrite).

## D2. Keep a single file

- **Decision**: Inline CSS and JS in `src/ui/index.html`.
- **Rationale**: The server serves only this HTML file (`src/mastra/index.ts`). Extra files would need new routes. No build step, as the constitution requires.
- **Alternatives considered**: Separate `.css` and `.js` files (needs static serving). A UI framework or Tailwind (new dependency, build step).

## D3. Fonts and icons

- **Decision**: System font stack. The sparkle is a text character or inline SVG. No web fonts or icon packages.
- **Rationale**: No external requests and no dependency.
- **Alternatives considered**: Google Fonts (external request, privacy and offline issues).

## D4. Result layout

- **Decision**: A summary card with outcome and confidence pills, then one card per non-empty section (cited articles, steps, triage note, missing information), then a footer with the knowledge-base date. Stale notice as an amber banner, errors as a red banner.
- **Rationale**: Meets FR-004 to FR-007. Grounding and uncertainty are visible at a glance.
- **Alternatives considered**: One long card with headings (closer to today, harder to scan).

## D5. Pill colours

- **Decision**: Outcome: `resolved` green, `no-known-fix` amber. Confidence: `high` green, `medium` amber, `low` red. Anything else gets a neutral grey pill, built from the raw value.
- **Rationale**: Values come from `src/core/schemas.ts`. A neutral fallback keeps the page working if values are added later (spec edge case).
- **Alternatives considered**: Colour only by confidence (hides the outcome).

## D6. Loading and double-submit

- **Decision**: Shimmer placeholder blocks while waiting. The Process button is disabled during the request and re-enabled in a `finally`. The shimmer respects `prefers-reduced-motion`.
- **Rationale**: Meets FR-008 and avoids duplicate model calls, which cost money.
- **Alternatives considered**: A spinner only (no layout hint, same effect).

## D7. Untrusted text

- **Decision**: Build the DOM with `textContent` and `createElement` only. A test asserts that `innerHTML` does not appear in the page.
- **Rationale**: Ticket text and model output are untrusted (existing project rule). The test pins it.
- **Alternatives considered**: Sanitising HTML (more code and more risk).

## D8. Testing approach

- **Decision**: Extend the existing text-based page tests in `tests/integration/page.test.ts`. Write them first and confirm they fail. Add a manual visual check in the quickstart.
- **Rationale**: The project has no browser test tooling, and adding it would be a new dependency (principle VIII).
- **Alternatives considered**: Playwright (heavy new dependency, not justified for one page).
