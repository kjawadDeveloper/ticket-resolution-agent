# Quickstart

How to run and check the feature once it is built. For setup details, see [contracts/interfaces.md](./contracts/interfaces.md).

## Prerequisites
- Node.js 22.18 or newer and npm.
- An Anthropic API key.
- The location of the knowledge base endpoint.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `ANTHROPIC_API_KEY` and `KNOWLEDGE_BASE_URL`.

## Scenario 1: paste a ticket (user story 1)
1. `npm run dev`, then open the printed address followed by `/resolver`.
2. Paste a ticket whose error is "Flight returned timeout error ... Deadline Exceeded".
3. **Expect:** outcome `resolved`, a citation to the source-system timeout article, its rerun steps, and a confidence level.

## Scenario 2: a ticket with no matching article (user story 2)
1. Paste a ticket whose error is an expired or disabled secret.
2. **Expect:** outcome `no-known-fix`, no citations, and a triage note labelled as not from the knowledge base.

## Scenario 3: a batch of new tickets (user story 3)
1. Put tickets in the standard format in a JSON file.
2. `npm run resolve -- path/to/tickets.json`
3. **Expect:** one result per ticket, and a clear error for any malformed ticket without stopping the rest.

## Scenario 4: cache behaviour
1. Run two resolutions within the TTL: the knowledge base is fetched once.
2. Set the endpoint to something unreachable with a saved copy present: the result is produced, shows the date of the saved copy and is flagged as using it after a failed refresh.

## Scenario 5: repeatability
1. Submit the same ticket three times.
2. **Expect:** the same outcome and the same cited article each time. Wording may differ slightly.

## Scenario 6: automated checks and the manual evaluation
- `npm test` passes without an API key.
- `npm run eval` is run by hand. It prints a result per provided ticket and an overall score, and compares retrieval with the send-all-articles baseline.
