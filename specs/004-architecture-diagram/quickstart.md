# Quickstart: Validate the Architecture Diagram

## 1. Automated checks (no API key needed)

```bash
npm test
```

Expected: all tests pass, including `tests/integration/architecture.test.ts` (tabs and roles, the SVG, the four stage names, no external URLs, decision numbers exist, every design table area present, no secrets or supplier names).

## 2. Manual check

Open `docs/architecture.html` by double-clicking it, with the network off if you can.

| Check | Expected |
|-------|----------|
| Opens | Architecture tab selected, diagram visible |
| Diagram | Ticket in, `POST /resolve`, Extract, Retrieve, Resolve, Verify, result out. Knowledge base and saved copy feed Retrieve and Verify. Manual evals shown apart |
| Legend | Model stages and plain-code stages look different |
| Text version | The numbered flow under the diagram matches the picture |
| Tradeoffs tab | Table rows with decision numbers, then the production list |
| Keyboard | Arrow keys, Home and End switch tabs |
| 375px wide | No sideways page scroll in either tab |

## 3. Links

`docs/design.md` and the README link to the file. `docs/design.md` says D1 to D44.
