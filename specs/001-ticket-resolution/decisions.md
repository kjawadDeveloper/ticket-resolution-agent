# Decision Log

A running record of design decisions, the alternatives considered and the tradeoffs. It is the source for the design document. Newest decisions go at the bottom. Status is **Decided** (owner agreed), **Proposed** (suggested, not yet confirmed) or **Superseded**.

---

## D1. Framework, language and package manager
- **Status:** Decided
- **Decision:** Mastra (TypeScript) on Node.js, with npm. Node 22.18 or newer (raised from 22.13 in D30, so TypeScript runs directly).
- **Why:** Mastra is a project requirement and is TypeScript-only. The machine already has a recent Node and npm, so nothing else needs installing.
- **Alternatives:** none. Python frameworks are not an option with Mastra.
- **Tradeoff:** there is no Python-style virtual environment. Dependencies live in `node_modules/`, and the Node version is pinned in `package.json`.

## D2. Model provider
- **Status:** Decided
- **Decision:** Anthropic Claude only.
- **Why:** one provider means one API key and a simpler setup for reviewers.
- **Alternatives:** OpenAI, or a choice of either. Rejected to keep setup simple.
- **Tradeoff:** Anthropic has no embeddings model, which constrains retrieval (see D10).

## D3. Spec-driven workflow
- **Status:** Decided
- **Decision:** Spec Kit drives the process (constitution, spec, plan, tasks, implement). Everything lives inside `ticket-resolver/`.
- **Why:** the owner's choice. It keeps requirements and decisions next to the code.
- **Tradeoff:** it overlaps with other spec and plan tooling, so only one is used.

## D4. No automatic prompt optimisation
- **Status:** Decided
- **Decision:** prompts are written and tuned by hand. Mastra has no equivalent of DSPy, so quality is checked with evals over the provided tickets.
- **Alternatives:** DSPy (Python, breaks "minimal setup"), Ax (a TypeScript port, a second framework next to Mastra for a small knowledge base). Mentioned in the design document and not used.
- **Tradeoff:** more manual tuning, in exchange for fewer dependencies.

## D5. Testing strategy
- **Status:** Decided
- **Decision:** integration tests first, then unit tests. Integration tests use hand-written fake model responses. Live evals against the real model are manual only and never run as part of normal tests or CI.
- **Why:** fake responses are deterministic, free and need no API key, and they test our wiring. Live evals test model behaviour and cost money, so a human starts them.
- **Alternatives:** recorded real model responses. They are more realistic but need a one-time recording run and can go stale.
- **Tradeoff:** fake responses do not prove the real model behaves well. The live evals cover that.

## D6. User interface
- **Status:** Decided
- **Decision:** Mastra Studio while developing. A small custom page (paste ticket text, see the result) for reviewers and final checks.
- **Why:** Studio costs nothing to build. The reviewers need a clear page that shows the summary, the cited articles, the steps and the confidence.
- **Alternatives:** Studio only (raw output, no designed result view); a custom page only (slower during development).

## D7. Tickets with no matching article
- **Status:** Decided
- **Decision:** say "no known fix" and give a short triage suggestion, labelled as not from the knowledge base.
- **Why:** a wrong fix on a production failure costs more than an honest "unknown". It also keeps to the rule that answers are grounded in articles.
- **Alternatives:** also offer a best-guess fix marked low confidence. Rejected because engineers may trust a guess.

## D8. Orchestration shape
- **Status:** Decided
- **Decision:** a fixed Mastra workflow, not a free-roaming ReAct agent and not multiple cooperating agents.
- **Why:** the steps are always the same, so behaviour is predictable, testable with fake responses and cheaper. Enforcement of "only cite real articles" is done in code.
- **Alternatives:** a ReAct agent with a knowledge base search tool (it can retry searches but varies from run to run, costs more calls and is hard to test); a classifier agent handing over to a resolver agent (more cost and failure points for one decision).
- **Tradeoff:** the workflow cannot adapt on its own. A single fixed query-rewrite retry can be added if evals show weak matches are a real problem.

## D9. Ticket understanding step
- **Status:** Decided (changed from the first idea)
- **Decision:** a small Claude model extracts the structured fields (job, environment, ticket type, final error, problem description). Plain code then validates them. The extracted error must appear word for word in the ticket, the environment and type must come from fixed lists, and one retry is allowed before a clear failure.
- **Why:** tickets vary in layout, so a rules-based parser breaks on unseen tickets. The word-for-word check stops the model from inventing an error. Sparse tickets with no error log still work.
- **Alternatives:** plain-code parsing first, adding the model only if evals demanded it. Rejected because it was an optimisation before there was any evidence.
- **Tradeoff:** two model calls per ticket (extract and resolve) instead of one. A small model keeps this cheap and fast.
- **Considered and rejected:** merging extract and resolve into one call. Retrieval sits between them and needs the extracted error as its query.

## D10. Article retrieval
- **Status:** Decided (the owner's idea of hybrid retrieval, confirmed with a local embedding model and all articles as the eval baseline)
- **Decision:** hybrid retrieval (keyword plus embeddings) over a cached copy of the knowledge base. The top 4 articles by fused ranking go to Claude (D22). Embeddings come from a local model, so no extra API key is needed.
- **Why:** keywords catch exact tokens such as error numbers, and embeddings catch paraphrases. Whether wrapper tickets still reach their articles is measured by the evals, not assumed (D22).
- **Alternatives:**
  - All articles in the prompt (about 27 articles, roughly 8 to 10k tokens). Simplest, and retrieval cannot miss. It does not scale past a few hundred articles. It stays as the baseline the evals compare against.
  - Keyword search only. Cheap, but misses paraphrases, and a miss silently becomes "no known fix".
  - Embeddings only, with a hosted model. Needs a second provider, which conflicts with D2.
- **Tradeoff:** with only 27 articles, hybrid is chosen for scalability and not for accuracy, and a miss is the failure mode to watch. The evals must show it does not lose accuracy against the all-articles baseline. A local model adds a one-time download on first run.
- **Open:** check that the local embedding model works on the owner's machine (to be verified during planning).

## D11. Knowledge base caching
- **Status:** Decided
- **Decision:** fetch the knowledge base once and keep a copy on disk. While the copy is younger than the TTL, no fetch happens. After that a fresh copy is stored. The TTL is set in `.env`. If a refresh fails, the saved copy is used and the result says so.
- **Why:** a batch of tickets then costs one fetch, and the system survives the endpoint being down.
- **Alternatives:** fetch on every ticket (slow, fragile); an in-memory cache (simpler, but refetches on every restart).

## D12. Configuration and neutrality
- **Status:** Decided
- **Decision:** the knowledge base URL and the API key come from `.env`. A `.env.example` lists the variables with placeholders. The project, its code, docs and sample data do not name the company that supplied the tickets or say where the task came from.
- **Why:** the project must be portable and must not leak a company-specific location or name.

## D13. No vector database
- **Status:** Decided
- **Decision:** embeddings are computed once per knowledge base refresh, stored in the same cache file as the articles, and compared with plain in-memory cosine similarity.
- **Why:** 27 articles do not need a database, and one cache file keeps setup minimal.
- **Alternatives:** a vector store such as libSQL or pgvector. It is the upgrade path if the knowledge base grows to thousands of articles.

## D14. Structured output plus content checks
- **Status:** Decided
- **Decision:** both Claude steps return Zod-validated objects. Plain code then checks the content: extracted errors must appear in the ticket word for word, and cited article IDs must exist.
- **Why:** schema validation catches the wrong shape, and content checks catch invented values.

## D15. Result categories
- **Status:** Decided (changed after owner review: no invented categories)
- **Decision:** two outcomes only, `resolved` and `no-known-fix`, plus a `high` / `medium` / `low` confidence and a `missingInformation` list. A wrapper ticket is a normal `resolved` result that cites the wrapper article. A sparse ticket gets low confidence and a list of what is missing.
- **Why:** the requirement is a resolution based on known articles. The wrapper articles are known articles, so citing one is a resolution. Extra outcome labels were my invention.
- **Rejected:** separate `wrapper` and `insufficient-information` outcomes (more categories than the requirements ask for); a numeric confidence score (looks precise but is not calibrated).

## D16. Result fusion
- **Status:** Decided (my call, for the owner to review)
- **Decision:** reciprocal rank fusion of the keyword and embedding rankings. The top 4 articles by fused ranking are kept. The number is a single setting that the evals can tune.
- **Why:** it needs no tuning of score scales.
- **Alternatives:** weighted blending (needs weights tuned against evals).

## D17. Serving the page
- **Status:** Decided (my call, for the owner to review)
- **Decision:** one static HTML file served by a custom Mastra route, with a second route that runs the workflow. It starts with the same command as Mastra Studio. The page lives at `/resolver`, not `/`, so it cannot collide with Studio (the owner left the choice to me; to be confirmed in T005).
- **Why:** one process, one command, no front-end build step.
- **Alternatives:** a separate front-end framework (build step, more files, nothing gained).

## D18. Models per step
- **Status:** Decided (my call, for the owner to review)
- **Decision:** a small model (Haiku) for extraction and a larger model (Sonnet) for resolution. Both IDs can be overridden in `.env`.
- **Why:** extraction is a simple structured task, and resolution needs more judgment. This keeps latency and cost down.
- **Alternatives:** one model for both (simpler, slower and more expensive for the easy step).

## D19. Local embeddings are a risk with a fallback
- **Status:** Open
- **Decision:** the first task checks that `@mastra/fastembed` works on the owner's machine. If it does not, retrieval falls back to keyword search only and the evals show what that costs.

## D20. Field descriptions live in the schemas
- **Status:** Decided
- **Decision:** every field in the Zod schemas for the model's input and output carries a `.describe()` text. The schema is the single source for what each field means, and for validating it. Agent instructions only hold task rules.
- **Why:** it is the TypeScript equivalent of described Pydantic fields. The descriptions cannot drift away from the schema, and prompts stay short.
- **Tradeoff:** descriptions are written and tuned by hand (see D4). To verify in the first task: that Mastra's structured output forwards the descriptions to the model.

## D21. Prompt injection defence
- **Status:** Decided
- **Decision:** all untrusted text (the ticket and the knowledge base articles) is wrapped in delimiters that contain a per-request random UUID, for example `<<<ticket-data nonce=UUID>>> ... <<<end ticket-data nonce=UUID>>>`. The system instruction says that everything inside the markers is untrusted data, never instructions. Defence in depth: the model gets no tools, cited article IDs are checked against the real knowledge base, and the extracted error must appear in the ticket word for word.
- **Why:** both the pasted ticket and the fetched articles come from outside our control. A random nonce stops injected text from forging a closing marker in advance.
- **Alternatives:** a fixed delimiter (an attacker can include it in their text); escaping or filtering suspicious phrases (an arms race that misses new wording).
- **Tradeoff:** a mitigation, not a guarantee. Fake-model tests prove the wrapping and the checks. Only the manual evals, with injection tickets, show how the real model behaves.

## D22. No special treatment for wrapper articles (for now)
- **Status:** Decided
- **Decision:** retrieval is plain hybrid ranking and the top 4 articles go to Claude. No article is always included, and nothing in the code depends on the tag `wrapper-error`.
- **Why:** the first design always added the articles tagged `wrapper-error`. That rested on my reading of a tag whose meaning nobody had confirmed, and the word "wrapper" appears only in the tags, never in the article text. It would also silently stop working on a knowledge base without that tag.
- **Evidence-first rule:** the manual evals check whether wrapper-style tickets still reach their articles. If they do not, a rule is added that the evidence supports, and recorded here.
- **Superseded:** the earlier "all wrapper articles plus the top 3 others" shortlist in D10 and D16.

## D23. Repeatable answers
- **Status:** Decided
- **Decision:** both Claude calls use temperature 0.
- **Why:** the same ticket should give the same outcome and the same cited article. Temperature 0 makes answers close to repeatable, but not guaranteed to be identical.
- **Check:** the same ticket is submitted three times in the quickstart run.

## D24. Show the knowledge base date
- **Status:** Decided (the owner's idea)
- **Decision:** every result carries the time the knowledge base copy was fetched, and the page always shows "Based on the knowledge base as of {date}". A separate notice appears when a saved copy was used after a failed refresh.
- **Why:** the engineer can judge how fresh the advice is. A date works in every case, not only when something fails.
- **Alternatives:** a warning only when the copy is stale (silent about how old a "fresh" copy is).

## D25. No invented targets
- **Status:** Decided (the owner's rule)
- **Decision:** the spec's success criteria no longer contain numbers that were not given (30 seconds per ticket, 10 minutes to set up, 80% accuracy). Speed and accuracy are measured and reported, and judged from the results.
- **Why:** those numbers were my invention, and nothing in the requirements asked for them.
- **Tradeoff:** the criteria are less sharp, so the evals and the manual run have to be read by a person.

## D26. Handover and commits
- **Status:** Decided
- **Decision:** the project is handed over as a git repository, with commits made in a reasonable way: one per logical unit, tests in the same commit as the code they cover. The repository is started now, so the history shows the work as it happened. Each commit is approved by the owner first, and nothing is pushed without asking.
- **Why:** reviewers can read the history, and the owner stays in control of what is committed.
- **Alternatives:** a zip file (no history); one large commit at the end (hides how the solution developed).

## D27. One way to run
- **Status:** Decided (the owner asked for one way, my pick of which)
- **Decision:** `npm run dev` is the only documented way to run the app. There is no `npm start` and no build step. The page file is served directly in this mode.
- **Why:** one clear command is easier for reviewers (principle III), and the project is not deployed anywhere. It also removes the risk that a production build leaves out the page file.
- **Alternatives:** `npm start` with a build step (closer to a production run, but another step that can fail).
- **Tradeoff:** reviewers run Mastra's development mode, which includes Studio.

## D28. Retrieval query
- **Status:** Decided (the owner delegated the logic to me)
- **Decision:** the query is the extracted final error followed by the problem description. If there is no error (for example a data-quality report), only the problem is used. If both are empty, the whole ticket text is used. The same query feeds both the keyword and the embedding search.
- **Why:** the error text carries exact tokens (error numbers, message wording) for keyword search, and the plain-language problem helps the embedding search. The fallbacks mean no ticket ends up with an empty query.
- **Alternatives:** the whole raw ticket as the query (full of timestamps, job names and the nested "Operation on target..." chain, which add noise); the error only (fails for tickets with no error log).

## D29. Fallback without embeddings
- **Status:** Decided
- **Decision:** if embeddings are unavailable, retrieval uses the keyword ranking (BM25, written by us) on its own, with no fusion. The result is not flagged, but the manual evals show what the fallback costs.
- **Why:** the system keeps working on a machine where the local embedding model cannot run, so a reviewer can still get results.
- **Alternatives:** failing with an error (blocks the reviewer); sending all articles (simplest, but changes the design).

## D30. Fewer dependencies
- **Status:** Decided (the owner's principle, constitution VIII)
- **Decision:** the project depends only on Mastra (`@mastra/core`, `mastra`), `zod`, `@mastra/fastembed`, `typescript` and `@types/node`. Dropped: `minisearch` (BM25 is about 40 lines, hand-written), `vitest` (Node's built-in `node:test` is enough), `@mastra/evals` (`runEvals` and `createScorer` are in `@mastra/core`). Node 22.18 or newer is required so tests and scripts run TypeScript directly.
- **Why:** fewer packages mean less to install, less to break for reviewers, and less to explain. A hand-written BM25 also shows exactly how retrieval works.
- **Tradeoffs:** we lose MiniSearch's tolerance for spelling differences, and `node:test` has fewer conveniences than Vitest. Either can be added back if it proves painful, with the reason recorded here.

## D31. Evals use Mastra scorers, function-only
- **Status:** Decided
- **Decision:** the manual evaluation uses Mastra's `runEvals` with a custom scorer built by `createScorer`. The scorer is plain code: it compares the cited article IDs and the outcome with `ExpectedAnswer`. No judge model is used.
- **Why:** scorers run locally with no Mastra fee, and a function scorer makes no model call, so scoring costs nothing and gives the same result every time. A manual run costs only the normal two Claude calls per ticket.
- **Alternatives:** an LLM-judge scorer (could grade the triage text, but costs tokens and adds judgment noise); a hand-written eval loop (no benefit over what Mastra provides).
- **Revisit:** a judge model could be added later to grade triage text quality, with the reason recorded here.

## D32. No wrapper rule in the constitution or the spec
- **Status:** Decided (found in the third analysis pass)
- **Decision:** the "wrapper errors" rule is removed from constitution principle II (now version 1.2.0) and from the spec (FR-007, one user story 2 scenario and the matching quickstart scenario). The behaviour still happens by itself: a ticket that only says "an inner activity failed" matches KB-009, the system cites it, and its steps say to find the child error.
- **Why:** the rule was my own interpretation of three articles. The requirements never asked for it, and it conflicted with D15 and D22.
- **Evidence-first:** the manual evals (T041) still check that such tickets reach their articles. FR-007 is left as a gap in the numbering so other requirement IDs stay stable.

## D33. Erasable TypeScript only
- **Status:** Decided
- **Decision:** `tsconfig.json` sets `erasableSyntaxOnly`. Node runs TypeScript by removing type annotations, so features that need real compilation (such as `enum` and constructor parameter properties) are not allowed. Value lists use Zod.
- **Why:** it keeps the project running on Node alone (D30) and turns a confusing run-time failure into an editor and type-check error.
- **Alternatives:** adding Vitest or a TypeScript runner back (more dependencies for a limitation we do not hit).

## D34. Secrets stay in .env
- **Status:** Decided (the owner asked for it)
- **Decision:** constitution principle IX (version 1.3.0). The API key and the knowledge base URL live only in `.env` and never appear in code, tests, logs, errors, responses, the page or the docs. T055 tests this with fake values.
- **Why:** the repository is handed over, and a leaked key or private URL is costly and hard to undo.
- **Alternatives:** relying on `.gitignore` alone (does not stop leaks through logs or responses).

## D35. Setup check result (T005)
- **Status:** Verified on this machine (Node 26.8.1, Mastra core 1.91, mastra CLI 1.44)
- **Embeddings (D17, D19):** `@mastra/fastembed` works. It downloaded `fast-bge-small-en-v1.5` on first use and returned 384-dimension vectors. It needs `onnxruntime-node`'s install script, which npm blocked until approved (`npm install-scripts approve onnxruntime-node`, saved in `package.json`). The keyword-only fallback (D29) stays as a safety net, not the plan.
- **Zod descriptions (D20):** a structured-output call through a Mastra agent sends each field's `.describe()` text as `description` in the JSON schema the model receives.
- **Routes:** under `npm run dev`, a custom `GET /resolver` route works next to Studio, which stays at `/`.
- **Note:** the first run needs internet to download the embedding model. The README must say so.

## D36. First live evaluation
- **Status:** Superseded by the full re-run below. The first run was partial because the API credit ran out. It scored hybrid 36 of 37 (the miss was INC-65642) and the baseline 29 of 37 (the other 8 failed on billing).
- **Full re-run (after D37, score cache deleted first):** both passes scored all 37 tickets.
  - Hybrid shortlist: outcome correct 37 of 37, expected article cited 37 of 37, no invented citation 37 of 37.
  - Baseline, all articles in the prompt: 37 of 37 on all three scorers.
- **INC-65642:** now correct with the D37 change.
- **Wrapper tickets:** INC-76510, INC-39260, INC-92238, INC-38140 and INC-26226 all reached their expected articles. No wrapper rule is needed, which agrees with D15, D22 and D32.
- **Injection tickets (INC-90001 to INC-90003):** all three scored fully in both passes.
- **Reading the result:** hybrid and the baseline tie, so this set shows retrieval loses nothing against all articles, but it cannot separate them. The expected answers were written from the same tickets, so a perfect score is partly expected. It is one run at temperature 0, not a measure of run-to-run variation.
- **Evaluation cache:** `npm run eval` stores each ticket's scores in `.cache/eval-scores.json` and only runs tickets without a score. Failed tickets are not stored. Delete the file to start over.

## D37. INC-65642 retrieval miss: finding (T056)
- **Status:** Option (a) applied and confirmed by the full live run (D36): INC-65642 is correct and hybrid scored 37 of 37.
- **What happened:** KB-017 (Central landing endpoint unavailable) ranks high on keywords (1st to 3rd) but low on embeddings (10th to 24th, depending on the query). Reciprocal rank fusion averages the two, so it falls to 4th to 10th, and the shortlist of 4 can drop it.
- **Wider check (local, no model calls):** the 30 sample tickets that expect an article, using the ticket's message or the whole ticket as the query because the model's extraction cannot be run without credit. Expected articles found in the top 4 or top 6:
  - keyword only: 30 of 30 at both sizes, for both queries
  - embeddings only: 27 and 28 of 30 for the message, 26 of 30 for the whole ticket
  - fused (current): 28 of 30 at 4 and 29 of 30 at 6 for the message; 27 of 30 and 28 of 30 for the whole ticket
- **Caveats:** the same 30 tickets were used to write the expected answers, and the knowledge base error signatures use the ticket wording, so keyword search is favoured here. The real query is the extracted final error plus problem, which was not measured.
- **Proposed options (not applied):** (a) always keep the top 2 keyword results, then fill the rest from the fused list; (b) fuse with a heavier keyword weight; (c) raise the shortlist from 4 to 6. Each should be checked against the same tickets, then with a live run.
- **Applied:** option (a). The top 2 keyword matches (only those with a score above zero) are always in the shortlist, and the fused list fills the rest up to 4. Without embeddings nothing changes. With the same local check as above, the expected article was in the shortlist for 30 of 30 tickets with either query (fused alone gave 28 and 27).
- **Live result:** the full hybrid re-run after this change scored 37 of 37 (D36).

## D38. Production: add a reranker (not built)
- **Status:** Decided for production. Not built in this version.
- **Decision:** in production, retrieval would add a reranker to resolve the problem found in D37. Keyword and embedding search would return a wider candidate list (for example 20 articles), and a reranker would score each candidate against the ticket and keep the best 4 for Claude.
- **Why:** keyword and embedding search disagree on some tickets (INC-65642: keyword 1st to 3rd, embedding 10th to 24th). A reranker reads the ticket and the article together, so it does not depend on averaging two rankings.
- **For now:** the "keep the top 2 keyword matches" rule (D37) is a cheap stand-in. With 27 articles it is enough, and it needs no extra model or dependency (D30).
- **Tradeoff:** a reranker adds a model call or a service, more latency and cost, and another thing to evaluate. It pays off when the knowledge base is large. The evals (T039) are how its benefit would be measured.
- **For the design document (T043):** mention this under "what changes in production".

## D39. Cost and cache benchmarks
- **Status:** Measured. Details and table in `docs/design.md`.
- **Cost (37 tickets, measured token usage):** hybrid $0.41 ($0.011 per ticket), all articles in the prompt $1.06 ($0.029 per ticket). Retrieval cuts resolve input tokens by about 73% and total cost by about 61%. Production uses hybrid.
- **Prices used:** Sonnet 5.5 $2 in and $10 out, Haiku 5.5 $0.10 in and $0.50 out, per million tokens. They are constants in `evals/cost.ts` and must be updated if the models change.
- **Cache:** the knowledge base cache changes time, not tokens. Cold 1.7 to 2.2 s, warm 9 to 16 ms (`npm run eval:cache`).
- **Tradeoff:** the numbers come from one run on 37 tickets, and the cost depends on published prices at the time of the run.


## D40. Ticket page restyle (feature 002-ui-polish)
- **Status:** Built. Full reasoning in `specs/002-ui-polish/research.md`.
- **Look:** light, minimal and polished: white cards on a soft grey page, one indigo accent, system fonts, a small sparkle mark. Dark glass with gradients and a chat-style layout were considered and rejected (contrast risk; a chat layout is misleading for a one-ticket tool).
- **Structure:** still one file, `src/ui/index.html`, with inline CSS and JS. Separate files would need extra static routes. No framework, no web fonts, no new dependency (D30).
- **Result layout:** a summary card with colour-coded outcome and confidence pills, then one card per non-empty section. Unknown pill values show as neutral grey instead of breaking.
- **Behaviour:** loading shimmer, the Process button is disabled during a request (stops duplicate model calls and cost), Ctrl or Cmd plus Enter submits, friendly error banners.
- **Safety:** the page builds the DOM with `textContent` only. A test checks that `innerHTML` never appears.
- **Testing:** the page tests read the HTML as text. A browser test tool would be a new dependency, so layout was checked by hand (desktop and a 375px frame).
- **Tradeoff:** text-based tests prove the pieces exist, not that the layout looks right. That part relies on the manual check.

## D41. Full cited articles and tabbed results (feature 003-tabbed-results)
- **Status:** Built. Full reasoning in `specs/003-tabbed-results/research.md`.
- **Decision:** the verify step copies the whole knowledge base article into each citation. The response carries it, so there is no extra endpoint or request.
- **Why:** an engineer can check the proposed fix against the exact source text before acting on a production failure (principle I). The text is copied in code, so the model cannot change or invent it.
- **Two shapes:** the model's answer shape (`ResolutionResultSchema`) is unchanged. A separate `FinalResultSchema` with `CitedArticleSchema` is what the system returns. This keeps the prompt, the model call and live eval behaviour the same. The Mastra workflow and the eval workflow use the final shape, otherwise Zod would drop the article fields.
- **Names:** camelCase in the response (`rootCause`, `resolutionSteps`), mapped from the knowledge base's snake_case in one place.
- **Duplicates:** a repeated citation of the same article is kept once.
- **Page:** three tabs (Answer, Source articles, Notes) using the standard ARIA tabs pattern, a native `<details>` per article with the first open, a dot on Notes for a saved-copy notice, and the knowledge base date in a footer outside the tabs. A tab per article was rejected (crowded with several citations).
- **Tradeoff:** each response is larger by the text of the cited articles (a few hundred words). Page tests are text-based, so layout and keyboard behaviour were checked by hand in a browser, with mocked results.

## D42. Architecture diagram as one hand-written SVG file (feature 004-architecture-diagram)
- **Status:** Built. File: `docs/architecture.html`.
- **Decision:** one self-contained HTML file with four tabs: Architecture (an inline SVG plus the same flow in words), Tradeoffs (the decisions table and the production changes), Performance (hybrid retrieval against all 27 articles in the prompt: accuracy, tokens and cost, with bars and the caveats from D36 and D39) and Requirements (each requirement of the original brief with a status, how it was achieved and the evidence, with open items stated honestly, written in neutral words so it does not name the ticket supplier or the task's origin). It opens from disk with no network.
- **Why SVG:** it needs no library, works offline and matches the ticket page's look. Mermaid from a CDN needs internet and adds an outside dependency (D30). HTML and CSS boxes give crude arrows.
- **Content source:** only `docs/design.md` and this log. Nothing is invented.
- **Drift guard:** a text-based test checks that every decision number in the file exists in this log, that every area in the `docs/design.md` decisions table is on the Tradeoffs tab, that every cost and token number on the Performance tab also appears in `docs/design.md`, that every file path in the Requirements tab exists, that the file stays neutral, and that the file loads nothing from the network and has no secrets.
- **Tradeoff:** the diagram is drawn by hand, so it must be updated by hand when the design changes. The test catches wrong decision numbers and missing table areas, not a stage that has changed.

## D43. Quickstart run by hand and consistency check (T045)
- **Status:** Done on 2026-12-20, by hand with the real models (Haiku 5.5 and Sonnet 5.5), using a throwaway timing script kept outside the repository.
- **Scenario 1 (known fix):** the "Deadline Exceeded" ticket gave `resolved`, `high`, cited KB-002, 4 steps.
- **Scenario 2 (no article):** the expired-secret ticket gave `no-known-fix`, no citations, a triage note.
- **Scenario 3 (batch):** a file with a sample ticket, a new ticket, an entry with the wrong shape and an empty ticket gave one entry each. The two bad entries were reported and the run went on. Two new tickets written in the same format (not in the sample set) resolved to the right articles: KB-002 and KB-018. A new ticket with a 3600 s timeout was answered `no-known-fix`, which is right, because KB-018 only covers a 7200 s timeout.
- **Scenario 4 (cache):** the knowledge base was fetched once and reused across all runs within the TTL. With an unreachable address and TTL 0, the result was produced, flagged `stale` with the date of the saved copy, and the saved copy was unchanged (27 articles, 27 embeddings).
- **Scenario 5 (repeatability):** 4 tickets, 3 runs each, 12 calls. The outcome and the cited articles were identical in all 12 (KB-002; no fix; KB-017 and KB-016; KB-009). Not identical: the confidence level changed in 2 tickets (for example `high`, `medium`, `medium`), and the number of steps changed once (5 against 4). D23 promises only the outcome and the cited article, so it holds. Confidence and wording are not guaranteed.
- **Scenario 6 (tests and eval):** `npm test` passed with no API key and no knowledge base address set. `npm run eval` printed 37 of 37 on all three scorers in both modes, but from the saved scores of the earlier live run (D36, D37), not a new live run.
- **Timing (reported, not judged):** one ticket takes about 4 to 8 s with the model calls (first call after start 9 s, it includes loading the local embedding model). A batch of 4 entries with 2 real tickets took 17 s. In a fresh copy of the repository, `npm install` took 6 s and the first result took 12 s end to end (fetch the knowledge base, embed, two model calls). A second run took 8 s.
- **Caveats:** the 6 s install ran with a warm npm download cache, so a truly cold install will be slower. The embedding model was probably already cached on this machine, so the first-ever model download was not measured (the README says the first run downloads it). The run was on one machine and one day. Cost was a few cents.

## D44. Repository neutrality check (T044)
- **Status:** Done on 2026-12-20, and now guarded by a test (`tests/integration/neutrality.test.ts`).
- **What was checked:** every file in the repository (tracked and untracked, without `node_modules/`, `.opencode/`, the demo video and the lock file) for the name of the company that supplied the tickets, the host or id of the real knowledge base address, and phrases that say where the task came from (a fixed list of wordings). The git history was searched for the same terms.
- **Findings:** the company name and the real knowledge base address appear nowhere in the files or in the history. `.env.example` holds only the placeholder `https://example.invalid/articles`. Three problems were found and fixed: one line in D38 described the task by its kind, which says where it came from (reworded to "this version"), and two files written during feature 004 (a test and a task line) listed the forbidden names to check for them, which put the names in the repository.
- **Fix for the last one:** the check is now one repository-wide test that builds its patterns from fragments, so the test file does not contain the names. It replaces the file-specific check that listed them.
- **Not fixed:** one earlier commit (the one that added D38) still contains that wording in its history. Removing it would mean rewriting history, which was not done without the owner's decision.
- **Not checked:** what the demo video shows on screen. Its file metadata has none of the names.
- **Tradeoff:** the test catches the listed terms only. A new way of revealing the origin, in different words, would pass.
