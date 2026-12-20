# UI Contract: Tabbed Result

Builds on `specs/002-ui-polish/contracts/ui-contract.md`. Everything there still holds. This adds the tab layout.

## Tabs

| Tab | Shown when | Contents |
|-----|------------|----------|
| Answer | Always, selected first for every new result | Summary, outcome and confidence pills, numbered resolution steps |
| Source articles | `citations` is not empty | One `<details>` per cited article with all non-empty fields. The first article is open |
| Notes | There is a triage note, missing information or `knowledgeBaseStale` | Triage note (labelled "not from the knowledge base"), what is missing, the saved-copy notice |

The "Based on the knowledge base as of …" line is a footer below the tabs, outside every panel.

## Accessibility and keyboard

| Element | Requirement |
|---------|-------------|
| Tab strip | `role="tablist"` |
| Each tab | `<button role="tab">` with `aria-selected`, `aria-controls` and `tabindex` (0 for the selected tab, -1 for the others) |
| Each panel | `role="tabpanel"` with `aria-labelledby` |
| Keys | Left and Right arrows move and select, Home and End jump to the first and last tab |
| Saved-copy marker | A visible dot on the Notes tab when `knowledgeBaseStale` is true |

## Article section fields, in order

`articleId` and `title` (summary line), `category`, `lastUpdated`, `symptoms`, `errorSignatures`, `rootCause`, `resolutionSteps` (numbered), `tags` (small pills). Empty strings and empty lists are left out.

## Class names

Existing: `pill`, `pill-*`, `notice`, `error`, `skeleton`. New: `tabs`, `tab`, `tabpanel`, `article`, `tag`.

## Safety

All text is inserted with `textContent`. `innerHTML` must not appear in the page.
