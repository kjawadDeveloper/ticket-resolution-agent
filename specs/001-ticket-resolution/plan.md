# Implementation Plan: Automated Ticket Resolution

**Branch**: `001-ticket-resolution` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

## Summary

Take the raw text of a failed-load ticket and propose a resolution grounded in a knowledge base of past fixes. A fixed Mastra workflow runs four steps: Claude extracts the ticket's key facts and plain code validates them; plain code retrieves the top 4 articles with hybrid keyword and local-embedding search over a TTL-cached copy of the knowledge base; Claude writes a structured resolution; plain code verifies that every citation is real. Results are shown on a custom paste-and-process page, through an HTTP endpoint and through a batch command. Design decisions are in [decisions.md](./decisions.md), research in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript on Node.js 22.18 or newer, which runs TypeScript files directly (the machine has Node 26.8.1)

**Primary Dependencies**: Mastra (`@mastra/core`, `mastra` CLI), `zod`, `@mastra/fastembed` (local embeddings), `typescript` and `@types/node` (type checking). Keyword search, the test runner (`node:test`) and the evals (`runEvals` in `@mastra/core`) use no extra packages (D30).

**Storage**: one JSON cache file for the knowledge base snapshot (articles, embeddings, fetch time); no database

**Testing**: Node's built-in test runner (`node:test`). Integration tests first, using hand-written fake model responses. Live evals run only by hand.

**Target Platform**: a developer machine or reviewer machine running Node; no deployment

**Project Type**: a single Mastra project with a small web page

**Performance Goals**: none set. Speed is observed and reported in the manual run, not targeted.

**Constraints**: Anthropic models only; URL and keys from `.env`; one-command start; no company name or task origin anywhere

**Scale/Scope**: about 27 articles, 34 sample tickets; the design should stay sensible up to a few hundred articles

## Constitution Check

*GATE: passed before research and re-checked after design.*

| Principle | How the plan meets it |
|-----------|----------------------|
| I. Grounded answers only | The verify step rejects any citation that is not in the knowledge base; `no-known-fix` has no citations or steps. |
| II. Honest uncertainty | `confidence` and `missingInformation` are part of the result schema. |
| III. Minimal setup | `npm install`, `.env`, `npm run dev`. The page is served by the same process as Studio. |
| IV. Any ticket in, same format | Claude extracts the fields from raw text; nothing is hardcoded to sample tickets or article IDs. No rule depends on a tag or an article ID. |
| V. Decisions written down | [decisions.md](./decisions.md) is updated with every choice. |
| VI. Measured, not assumed | `npm run eval` scores the 34 tickets against a hand-made expected-answer file and compares hybrid retrieval with the send-all baseline. |
| FR-018 untrusted data | Nonce-delimited wrapping and a system instruction (D21), no tools for the model, citations checked in code. |
| VII. Integration first, evals manual | Integration tests with fake model responses come before unit tests; `npm test` never calls the real model; `npm run eval` is separate. |
| IX. Secrets stay in .env | `.env` is git-ignored, `.env.example` has placeholders, T055 checks that no secret leaks into responses, errors, logs or the page (D34). |
| VIII. As few dependencies as possible | Six packages (`@mastra/core`, `mastra`, `zod`, `@mastra/fastembed`, `typescript`, `@types/node`), each justified in D30. Keyword search, the test runner and the evals use no extra package. |

**Open risk:** local embeddings (`@mastra/fastembed`) are unverified on this machine. The first task checks it. If it fails, retrieval falls back to keyword search and the plan is updated.

## Project Structure

### Documentation (this feature)

```text
specs/001-ticket-resolution/
├── spec.md
├── plan.md              # this file
├── decisions.md         # running decision log
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── interfaces.md
└── tasks.md             # created by /speckit.tasks
```

### Source Code (repository root)

```text
src/
├── mastra/
│   ├── index.ts                  # Mastra instance, workflow and routes registered
│   ├── agents/
│   │   ├── extractor.ts          # small model, structured ticket facts
│   │   └── resolver.ts           # larger model, structured resolution
│   └── workflows/
│       └── resolve-ticket.ts     # extract → retrieve → resolve → verify
├── core/                         # plain code, no model calls
│   ├── config.ts                 # reads and checks .env
│   ├── schemas.ts                # Zod schemas from data-model.md
│   ├── security/
│   │   └── untrusted.ts          # nonce-delimited wrapping of untrusted text
│   ├── knowledge-base/
│   │   ├── client.ts             # fetches articles
│   │   └── cache.ts              # TTL file cache, stale fallback
│   ├── retrieval/
│   │   ├── keyword.ts
│   │   ├── embeddings.ts
│   │   ├── fusion.ts             # reciprocal rank fusion
│   │   └── retrieve.ts           # hybrid ranking, top 4
│   └── validation/
│       ├── extraction.ts         # word-for-word and fixed-list checks
│       └── result.ts             # citation and rule checks
├── cli/
│   └── resolve.ts                # batch command
└── ui/
    └── index.html                # paste-and-process page

docs/
└── design.md                     # the design document, written from decisions.md

scripts/
└── verify-setup.ts               # throwaway check from T005, deleted afterwards

data/
└── tickets.json                  # the sample tickets, cleaned of company names

evals/
├── expected.json                 # hand-made expected article per ticket
└── run.ts                        # manual live evaluation

tests/
├── integration/                  # first: whole workflow with fake model responses
├── unit/
└── fakes/                        # hand-written fake model responses

.env.example
README.md
```

**Structure Decision:** one project. `src/core` holds everything testable without a model, so the unit tests are fast and the model-calling code stays thin. `src/mastra` only wires things together.

## Complexity Tracking

No constitution violations to justify.
