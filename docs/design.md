# Design: Ticket Resolver

The full list of decisions (D1 to D44) is in `specs/001-ticket-resolution/decisions.md`. This document summarises it. For a picture of the flow and the tradeoffs table as tabs, open [`architecture.html`](./architecture.html) (one file, works offline).

## What it does

A failed data-pipeline ticket goes in as pasted text. The system extracts the key facts, finds matching knowledge base articles, and proposes a resolution grounded in those articles. It returns one of two outcomes:

- `resolved`: a summary, resolution steps, cited articles, a confidence (`high`, `medium` or `low`) and a list of missing information.
- `no-known-fix`: a short triage note, labelled as not from the knowledge base, with no citations.

Every result shows "Based on the knowledge base as of {date}" (D24). A separate notice appears when a saved copy was used after a failed refresh.

## How it works

A fixed Mastra workflow (D8) with four stages:

1. **Extract** (Haiku, D18). It pulls out the job, environment, ticket type, final error and problem. Plain code then validates the result. The error must appear word for word in the ticket, the environment and type must come from fixed lists, and one retry is allowed (D9, D14).
2. **Retrieve** (plain code, D10, D16, D28, D37). The query is the final error plus the problem, with fallbacks to the problem alone and then the whole ticket. Two rankings are made: BM25 keyword search (hand-written) and local embeddings (`@mastra/fastembed`). They are fused with reciprocal rank fusion. The top 4 go to Claude. The top 2 keyword matches are always kept (D37).
3. **Resolve** (Sonnet, D18). It sees the ticket and the shortlisted articles and returns a Zod-validated answer.
4. **Verify** (plain code). Cited article IDs must exist in the knowledge base. Invented citations are rejected. Verify then copies each cited article's full text from the knowledge base into the result, so the model never writes article text. The page shows it in a "Source articles" tab.

Both model calls use temperature 0 (D23) and have no tools. The page is one static HTML file at `/resolver`, with a `POST /resolve` route, both served by `npm run dev` (D6, D17, D27).

## Knowledge base

The URL comes from `.env`. A copy is cached on disk with a TTL from `.env`, and the embeddings are stored in the same file (D11, D13). If a refresh fails, the saved copy is used and the result says so. With 27 articles there is no vector database.

## Safety

- **Prompt injection (D21).** The ticket and the articles are untrusted. Each is wrapped in delimiters containing a per-request random UUID, and the system instruction says the content is data, never instructions. The model has no tools. Citations are checked in code. This is a mitigation, not a guarantee.
- **Secrets (D34).** The API key and the knowledge base URL live only in `.env`. They never appear in code, logs, errors, responses, the page or the docs.

## Testing and evaluation

- Integration tests come first, then unit tests. They use hand-written fake model responses, so they are free and need no API key (D5). `npm test` never calls a model.
- Live evals are manual (`npm run eval`). They use Mastra's `runEvals` with function-only scorers: outcome correct, expected article cited, no invented citation (D31). They cover 34 sample tickets and 3 injection tickets. Scores are cached per ticket.
- The eval also runs a baseline that puts all articles in the prompt, to check that retrieval loses nothing.

## Results (D36, D37)

Full live run, 37 tickets (34 samples and 3 injection tickets), temperature 0, score cache cleared first.

- Hybrid retrieval: 37 of 37 on outcome, 37 of 37 on expected article, no invented citations. All 5 wrapper tickets and all 3 injection tickets were handled correctly.
- Baseline (all articles in the prompt): 37 of 37 on all three scorers.
- An earlier run missed INC-65642. KB-017 ranks 1st to 3rd on keywords but 10th to 24th on embeddings, so fusion dropped it. Always keeping the top 2 keyword matches (D37) fixes it, and the full re-run confirms it.
- How to read this: hybrid and the baseline tie, so retrieval loses nothing here, but this set cannot separate them. The expected answers were written by the same author who read the tickets, so a perfect score is partly expected. It is a single run, not a measure of run-to-run variation.

## Cost and cache benchmarks (D39)

Measured from the API's token usage, 37 tickets per pass, no failures. Prices used: Sonnet 5.5 at $2 in and $10 out per million tokens, Haiku 5.5 at $0.10 in and $0.50 out. Run with `npm run eval:cost`.

| | Hybrid (top 4 articles) | All 27 articles |
|---|---|---|
| Extract (Haiku), tokens in / out | 41,246 / 16,797 | 41,258 / 16,191 |
| Resolve (Sonnet), tokens in / out | 122,125 / 15,479 | 445,380 / 16,093 |
| Cost for 37 tickets | $0.41 | $1.06 |
| Cost per ticket | $0.011 | $0.029 |

- Retrieval cuts resolve input by about 73% (about 3.3k against 12k tokens per call) and the total cost by about 61%. Output is the same.
- Production uses hybrid, so about $11 per 1,000 tickets at these prices.
- The knowledge base cache does not change tokens or cost. It saves time: `npm run eval:cache` measured a cold start (fetch and embed) at 1.7 to 2.2 s and a warm start (read from disk) at 9 to 16 ms, with no fetch and no embedding run. The cold figure excludes the one-time embedding model download.

## Decisions and alternatives

| Area | Chosen | Alternatives rejected | Tradeoff |
|---|---|---|---|
| Orchestration (D8) | Fixed workflow | ReAct agent, multi-agent handover | Cannot adapt on its own, but predictable, cheaper and testable |
| Extraction (D9) | Small model plus code validation | Rules-based parsing | Two model calls per ticket |
| Retrieval (D10, D16) | Hybrid BM25 plus embeddings, fused | All articles in the prompt, keyword only, hosted embeddings | With 27 articles, chosen for scalability, not accuracy |
| Embeddings (D2, D10) | Local model | Hosted embeddings API | One-time model download on first run |
| Outcomes (D15) | Two outcomes plus confidence | Extra labels, numeric confidence | Less detail, no invented categories |
| No match (D7) | "No known fix" plus triage | Low-confidence best guess | Fewer answers, but no guesses to trust |
| Wrapper tickets (D22, D32) | No special rule | Always include wrapper articles | Relies on evals, which showed it works |
| Prompts (D4) | Hand-tuned, checked by evals | DSPy, Ax | More manual tuning, fewer dependencies |
| Dependencies (D30) | Mastra, zod, fastembed only | MiniSearch, Vitest, `@mastra/evals` | No typo tolerance, fewer conveniences in tests |
| Evals (D31) | Function-only scorers | LLM judge | Triage text quality is not graded |

## What changes in production

- **Reranker (D38).** Keyword and embedding search would return a wider candidate list (for example 20 articles), and a reranker would score each candidate against the ticket and keep the best 4. This replaces the "keep the top 2 keyword matches" stand-in and removes the dependence on averaging two rankings. The cost is another model or service, more latency, and one more thing to evaluate. It pays off when the knowledge base is large.
- **Vector store (D13).** For thousands of articles, a vector store replaces the in-memory comparison.
- **Larger evaluation.** The eval set is small, and its expected answers were written by the same author as the tickets were read. Production needs a bigger, independently labelled set, and a judge model could grade the triage text (D31).
- **Retry on weak matches (D8).** A single query-rewrite retry can be added if evals show weak matches are a real problem.
- **Deployment (D27).** There is no build step today, and `npm run dev` is the only way to run it. A deployed service needs a build, authentication on the route and monitoring.
- **Stronger injection defence (D21).** The nonce and checks reduce the risk. A real deployment would add monitoring of the model's behaviour on adversarial tickets.

## Open items

- Measuring the first-ever download of the local embedding model and a cold `npm install` on a clean machine. Both were measured with warm caches (D43).

Done: the quickstart run by hand and the three-run consistency check (D43), and the repository neutrality check, now guarded by a test (D44).
