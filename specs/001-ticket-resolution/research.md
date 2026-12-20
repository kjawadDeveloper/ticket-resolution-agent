# Research

Resolves the open technical questions for the ticket resolution feature. Choices are also recorded in [decisions.md](./decisions.md) (D13 onwards).

## R1. How models are called
- **Decision:** use Mastra's string model IDs (`anthropic/claude-haiku-5-5` for extraction, `anthropic/claude-sonnet-5-5` for resolution). Mastra reads `ANTHROPIC_API_KEY` from the environment. The model IDs can be overridden in `.env`.
- **Rationale:** the Mastra docs say not to install an extra AI SDK package for chat models. It is the least setup and the least code.
- **Alternatives:** passing a provider object from the AI SDK (more code, no benefit).

## R2. Orchestration
- **Decision:** a Mastra workflow built with `createWorkflow` and `createStep`. The two Claude steps use agents inside steps. The other steps are plain functions.
- **Rationale:** matches D8 (fixed steps, one decision per model call). Each step has Zod input and output schemas, so every handover is typed and validated.
- **Alternatives:** a single ReAct agent with a search tool; multiple agents (see D8).

## R3. Structured output from Claude
- **Decision:** both Claude steps return a Zod-validated object (Mastra structured output). Plain code then validates the content (see D9, D14).
- **Rationale:** schema validation catches shape errors, and content checks catch invented values.

## R4. Keyword search
- **Decision:** an in-process BM25 keyword ranking, written by us (about 40 lines), over each article's title, symptoms, error signatures, root cause and tags.
- **Rationale:** 27 articles need no database. Writing it ourselves saves a dependency (D30) and lets the design document explain exactly how retrieval works. Error numbers such as `2627` are indexed as exact tokens. We give up tolerance for spelling differences.
- **Alternatives:** the `minisearch` library (fuzzy matching, but a dependency, dropped for D30); a hosted search service (needless).

## R5. Embeddings
- **Decision:** local embeddings from `@mastra/fastembed`, computed once per knowledge base refresh and stored in the same on-disk cache as the articles. Similarity is plain cosine similarity in memory.
- **Rationale:** Anthropic has no embeddings model (D2). A local model needs no API key. At 27 articles a vector database adds a dependency and no speed.
- **Alternatives:** a hosted embeddings model (needs a second provider); a vector database such as libSQL or pgvector (needless at this size; the upgrade path if the knowledge base grows to thousands of articles).
- **Risk:** the local model downloads on first run and its use with Node 26 is unverified. The first task is a small check. **Fallback:** if it fails, retrieval uses keyword search only and the evals show the cost.

## R6. Combining keyword and embedding results
- **Decision:** reciprocal rank fusion (RRF). Each article gets a score from its rank in each list, and the scores are added. The top 4 articles by fused ranking are kept.
- **Rationale:** RRF needs no tuning of score scales, which differ between the two methods.
- **Alternatives:** weighted score blending (needs weights tuned against evals).

## R7. Knowledge base cache
- **Decision:** a single JSON file under a cache directory holding the articles, their embeddings and the fetch time. It is considered fresh while younger than `KNOWLEDGE_BASE_TTL_SECONDS`. If a refresh fails and a saved copy exists, the saved copy is used and the result is flagged (`knowledgeBaseStale`).
- **Rationale:** see D11. One file is simple to inspect and delete.

## R8. Serving the custom page
- **Decision:** the page is a single static HTML file served by a custom route registered with `registerApiRoute`, and a second route accepts the pasted text and runs the workflow. This starts with the same command as Mastra Studio.
- **Rationale:** one process and one command (constitution III). No front-end build step.
- **Alternatives:** a separate front-end framework (build step, more files, nothing gained).

## R9. Tests and evals
- **Decision:** Node's built-in test runner (`node:test`) for integration and unit tests. Fake model responses are injected by replacing the two model-calling functions at the workflow boundary. Evals use `runEvals` and `createScorer` from `@mastra/core` with a custom scorer, started only by a dedicated command.
- **Rationale:** it needs no package, and Node 22.18 or newer runs TypeScript files directly. Injection at the boundary keeps the real workflow wiring under test.

## R10. Reading tickets
- **Decision:** a ticket file is a JSON array of objects with a `ticket_info` string. Pasted text is wrapped into the same shape. Nothing else is assumed about the layout, since Claude extracts the fields (D9).
- **Rationale:** requirement FR-010, that new tickets work unchanged.

## R11. Mastra Knowledge feature
- **Decision:** not used.
- **Rationale:** it is in alpha and its API may change between releases, and we need control over how keyword and embedding results are combined.
