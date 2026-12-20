# Ticket Resolver Constitution

Ticket Resolver reads failed data-pipeline tickets and proposes a resolution based on a knowledge base of past fixes. It is built with Mastra (TypeScript) using Anthropic Claude models.

## Core Principles

### I. Grounded Answers Only
Every proposed resolution MUST cite the knowledge base article(s) it comes from. If no article fits, the system MUST say so and MUST NOT invent a fix. A wrong fix on a production failure costs more than an honest "no known fix".

### II. Honest Uncertainty
Every result MUST carry a confidence level. Sparse tickets MUST NOT be over-interpreted.

### III. Runs With Minimal Setup
A reviewer MUST be able to run the project with `npm install`, an `ANTHROPIC_API_KEY` in `.env`, and one documented command. The README states the exact steps. A project that cannot be run is a failed project.

### IV. Any Ticket In, Same Format
Pointing the system at new tickets in the same JSON shape (`ticket_info` string) MUST work with no code changes. Nothing may be hardcoded to the 34 sample tickets or to the current set of articles.

### V. Decisions Are Written Down
Design choices, alternatives considered and tradeoffs (for example how articles are retrieved) MUST be recorded as they are made, so the design document can be written from them. The design document is graded as carefully as the code.

### VI. Measured, Not Assumed
Quality is checked with evals (Mastra `runEvals` and scorers) over the 34 provided tickets, run manually by a human (see VII), against a hand-made list of the expected article for each ticket. A prompt or retrieval change is judged by the eval results, not by eyeballing a few outputs.

### VII. Integration Tests First, Then Unit Tests (NON-NEGOTIABLE)
Every feature starts with an integration test that runs a ticket through the real flow. Unit tests for individual pieces come after.
- Deterministic integration tests use hand-written fake model responses, run without an API key, and run on every change. They verify our wiring (parsing, citing, handling "no match"), not model behaviour.
- Live evals call the real model against the 34 tickets. They are manual only: a human triggers them with a dedicated command. They MUST NOT run as part of the normal test command, in CI, or automatically from any agent or script. They verify model behaviour.

### VIII. As Few Dependencies As Possible
Every dependency MUST be justified in the decision log. Prefer what the platform already provides (Node built-ins, what Mastra already ships) over a new package. A package is added only when writing the code ourselves would be clearly larger or riskier, and the reason is recorded.

### IX. Secrets Stay In .env
`ANTHROPIC_API_KEY` and `KNOWLEDGE_BASE_URL` MUST live only in `.env`, which is git-ignored. They MUST NOT appear in code, tests, logs, error messages, API responses, the page or the docs. Errors may say a value is missing, never print it. `.env.example` holds placeholders only.

## Technology Constraints

- Language and framework: TypeScript on Node.js (>= 22.18), Mastra.
- Models: Anthropic (Claude) only. We use a single provider for a simpler setup.
- Package manager: npm. Everything for this project lives inside `ticket-resolver/`.
- Secrets live in `.env`, never in the repo. `.env` and `.opencode/` are git-ignored.
- Knowledge base source: a REST endpoint returning all articles as a JSON array. Its URL MUST come from `.env` (for example `KNOWLEDGE_BASE_URL`) and MUST NOT appear in the code, tests, docs or specs. A `.env.example` lists the variable with a placeholder.
- Neutrality: the project, code, docs and spec files MUST NOT name the company that supplied the tickets, or say where the task came from. The ticket and article formats are described generically.
- UI: Mastra Studio (`mastra dev`) during development. A small custom page, where the user pastes ticket text and sees the result, for reviewers and final checks. Both start from the project's documented commands.

## Development Workflow

- Spec Kit drives the workflow: constitution, specify, plan, tasks, implement.
- Git commits and pushes happen only with the owner's explicit approval.

## Governance

This constitution supersedes other practices in this project. Amendments are made by editing this file, bumping the version and recording the date. Plans and reviews MUST check compliance with these principles.

**Version**: 1.3.0 | **Ratified**: 2026-12-20 | **Last Amended**: 2026-12-20
