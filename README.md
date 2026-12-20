# ticket-resolver

Takes the text of a failed data-pipeline ticket and proposes a resolution based on knowledge base articles. Built with Mastra (TypeScript) and Anthropic Claude models.

The answer is either `resolved` (with the cited articles and their steps) or `no-known-fix` (with a labelled triage note). Every cited article is checked in code against the knowledge base, and its full text (category, symptoms, error signatures, root cause, resolution steps, tags) is copied from the knowledge base into the result, so the model never writes it.

## Demo
A screen recording of the ticket page in use: [docs/demo/ticket-resolver-demo.mov](docs/demo/ticket-resolver-demo.mov) (about 12 MB).

## Architecture
[docs/architecture.html](docs/architecture.html) is one file you can open in a browser, with no server or network. It has an **Architecture** tab (a diagram of the flow), a **Tradeoffs** tab (what was chosen and rejected, and what changes in production) a **Performance** tab (hybrid retrieval against sending all articles: same accuracy, about 61% lower cost) and a **Requirements** tab (what was asked, what was achieved and how, with open items). The written design is in [docs/design.md](docs/design.md).

## Requirements
- Node 22.18 or newer. Node runs the TypeScript files directly, so the code uses only erasable TypeScript syntax (no enums, no parameter properties).
- An Anthropic API key and the address of the knowledge base.
- Internet access on the first run: the local embedding model is downloaded then.

## Setup
```sh
npm install
cp .env.example .env
```
Edit `.env`:

| Variable | Required | Meaning |
|----------|----------|---------|
| `ANTHROPIC_API_KEY` | yes | Key for the Claude models |
| `KNOWLEDGE_BASE_URL` | yes | Where the articles are fetched from |
| `KNOWLEDGE_BASE_TTL_SECONDS` | no (default 3600) | How long the saved copy stays fresh |
| `EXTRACT_MODEL` | no | Overrides the extraction model |
| `RESOLVE_MODEL` | no | Overrides the resolution model |

`.env` is git-ignored. The key and the knowledge base address are never logged or returned.

## Run
```sh
npm run dev
```
Open `http://localhost:4111/resolver`, paste a ticket and press Process (or Ctrl/Cmd+Enter). The result opens in tabs: **Answer** (summary, outcome, confidence, steps), **Source articles** (each cited article in full, expandable) and **Notes** (triage note, what is missing, and a saved-copy notice). A tab is hidden when it has nothing to show. The same pipeline is available as `POST /resolve` with `{ "ticket_info": "<ticket text>" }`; each item in `citations` in the response carries the full article.

The knowledge base is saved to `.cache/knowledge-base.json` (with embeddings) and refreshed after the TTL. If a refresh fails, the saved copy is used and the result says so. The result always shows when the knowledge base copy was taken.

## Other commands
| Command | Purpose |
|---------|---------|
| `npm run resolve -- <file>` | Resolve every ticket in a JSON file (`[{ "ticket_info": "..." }]`), for example `data/tickets.json`. Prints one result per ticket. A bad ticket is reported and the run continues. |
| `npm test` | Integration and unit tests with fake model responses. No API key and no network needed. |
| `npm run eval` | Manual only. Runs the real models over the sample tickets and the injection cases, and compares the hybrid shortlist with sending all articles. Calls the API for every ticket, so it costs money and takes a while. |

## Using your own tickets
Put them in a JSON file as `[{ "ticket_info": "<raw ticket text>" }]` and run `npm run resolve -- your-file.json`. For evals, add an entry per ticket to `evals/expected.json` (`ticketId`, `expectedArticles`, `expectedOutcome`).

## Layout
- `src/core/`: the pipeline (knowledge base cache, retrieval, validation, `resolveTicket`)
- `src/mastra/`: Mastra agents, workflow, and the page and endpoint
- `tests/`: integration and unit tests
- `evals/`: manual evaluation
- `docs/`: design document
- `specs/`: requirements, plan, tasks and the decision log
