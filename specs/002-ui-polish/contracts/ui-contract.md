# UI Contract: Ticket Page

The page is the project's only custom user interface. These are the things other code and tests may rely on.

## Requests

- `POST /resolve` with `Content-Type: application/json` and body `{ "ticket_info": "<text>" }`. Unchanged.
- Success: `200` with a Result (see [data-model.md](../data-model.md)).
- Failure: a non-2xx status with `{ "error": "<message>" }`. The page shows the message, or a generic one if missing.

## Page elements that must exist

| Element | Requirement |
|---------|-------------|
| Ticket input | A `<textarea>`, with a placeholder, a visible focus style and an accessible label |
| Submit | `<button id="process">Process</button>`. Disabled while a request runs |
| Result region | `#result` with `aria-live="polite"` |
| Shortcut | Ctrl+Enter or Cmd+Enter in the textarea submits |

## Texts that must exist

- `Based on the knowledge base as of` followed by the formatted date.
- The `knowledgeBaseStale` field is checked and shows a saved-copy notice.
- A triage note label that says it is not from the knowledge base.

## Class names used for styling

`pill`, `pill-resolved`, `pill-no-known-fix`, `pill-high`, `pill-medium`, `pill-low`, `notice`, `error`, `skeleton`. Pill classes other than the five known ones are not generated. Unknown values use `pill` alone.

## Safety

All dynamic text is inserted with `textContent`. `innerHTML` must not appear in the page.
