# Research: Tabbed Results with Full Cited Articles

No unknowns remained. Decisions, recorded per constitution principle V.

## D1. Where the article data is added

- **Decision**: The verify step (`verifyResult`) copies the article from the knowledge base snapshot into each citation. The response carries it.
- **Rationale**: Verify already looks up each citation and overwrites its title. Doing the same for the whole article is the smallest change. The text is the real knowledge base text, never model output (FR-002). No extra request.
- **Alternatives considered**: A new `/article/:id` route fetched when a tab opens (extra endpoint, per-tab loading, more state). Letting the model return article text (could change or invent text, rejected).

## D2. Two schemas, not one

- **Decision**: `ResolutionResultSchema` stays as the model's answer shape. A new `CitedArticleSchema` and `FinalResultSchema` describe what the system returns.
- **Rationale**: The resolver agent builds the model's output schema from `ResolutionResultSchema`. Adding article fields there would make the model write them. Keeping the two apart leaves the prompt, the model call and live eval behaviour unchanged.
- **Alternatives considered**: Extending the existing schema and omitting the new fields for the model (easy to break by accident, hides the difference).

## D3. Field names in the response

- **Decision**: camelCase, matching the rest of the response: `articleId`, `title`, `category`, `lastUpdated`, `symptoms`, `errorSignatures`, `rootCause`, `resolutionSteps`, `tags`. `articleId` and `title` stay as they are.
- **Rationale**: The response already uses camelCase (`knowledgeBaseFetchedAt`). The knowledge base itself uses snake_case, so verify maps the names in one place.
- **Alternatives considered**: Nesting the whole article under `citations[].article` (breaks no field but changes the shape more). Copying snake_case through (mixed styles in one response).

## D4. Tab layout

- **Decision**: Three tabs: Answer, Source articles, Notes. Source articles appears only with citations. Notes appears only with a triage note, missing information or a saved-copy notice. The knowledge base date sits in a footer outside the tabs, so it is always visible.
- **Rationale**: The answer comes first and the evidence is one click away. Chosen by the owner. The footer satisfies FR-007.
- **Alternatives considered**: One tab per cited article (crowded with several citations).

## D5. Tab behaviour and accessibility

- **Decision**: The WAI-ARIA tabs pattern: a `role="tablist"`, `role="tab"` buttons with `aria-selected`, `aria-controls` and roving `tabindex`, and `role="tabpanel"` panels. Arrow keys, Home and End move between tabs. Answer is selected for each new result. A small dot on the Notes tab marks a saved-copy notice.
- **Rationale**: Meets FR-005, FR-008 and FR-009 with no library.
- **Alternatives considered**: Plain links and anchors (no keyboard model, no selected state).

## D6. Article sections

- **Decision**: Use native `<details>` and `<summary>` per article. The first article starts open. A single article starts open.
- **Rationale**: Built-in keyboard and screen reader behaviour, no script. Empty fields are left out.
- **Alternatives considered**: Custom accordion with scripts (more code and more to test).

## D7. Duplicate citations

- **Decision**: If the model cites the same article twice, verify keeps one copy.
- **Rationale**: Showing it twice is noise. The rule is cheap in verify.
- **Alternatives considered**: Rejecting the answer (a harmless repeat should not cost a retry or an error).

## D8. Output schemas in workflows and evals

- **Decision**: The Mastra workflow and the eval workflow both switch their output schema to `FinalResultSchema`.
- **Rationale**: Zod strips unknown keys, so with the old schema the article fields would be dropped from workflow output and from eval runs.
- **Alternatives considered**: Leaving them (silent data loss in Studio runs).

## D9. Testing approach

- **Decision**: Failing integration and unit tests first (constitution VII). Page tests stay text-based, plus a manual visual check. No live evals.
- **Rationale**: Wiring changes only. The model is unchanged.
- **Alternatives considered**: Adding a browser test tool (new dependency, rejected as in 002).
