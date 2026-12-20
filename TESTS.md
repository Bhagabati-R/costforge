# Tests

CostForge has 19 automated tests (Vitest). CI runs them on every push to main, together with lint, typecheck and build.

## How to run

    cd frontend && npm test
    cd backend && npm test

## Test list

| Area | File | Test |
|---|---|---|
| Cost engine | frontend/src/lib/costEngine.test.ts | should calculate correct cost for GPT-6.2 Sol |
| Cost engine | frontend/src/lib/costEngine.test.ts | should calculate correct cost for Claude Fable 5.2 |
| Cost engine | frontend/src/lib/costEngine.test.ts | should return 0 for zero requests |
| Cost engine | frontend/src/lib/costEngine.test.ts | should return optimization result with savings |
| Cost engine | frontend/src/lib/costEngine.test.ts | should recommend model substitution for good_enough quality |
| Cost engine | frontend/src/lib/costEngine.test.ts | should calculate totals for multiple workloads |
| Cost engine levers | frontend/src/lib/costEngine.levers.test.ts | batch savings equal the list-vs-batch price gap on the eligible share |
| Cost engine levers | frontend/src/lib/costEngine.levers.test.ts | caching savings are positive, below the input cost, and need a long enough prefix |
| Cost engine levers | frontend/src/lib/costEngine.levers.test.ts | does not double-count: each lever starts from the previous lever cost |
| Cost engine levers | frontend/src/lib/costEngine.levers.test.ts | does not apply caching to traffic already sent to batch |
| Cost engine levers | frontend/src/lib/costEngine.levers.test.ts | applies exactly 20% committed-capacity discount |
| AI intake validation | backend/src/lib/ollama.test.ts | rejects JSON that does not match the schema and asks for manual entry |
| AI intake validation | backend/src/lib/ollama.test.ts | rejects text that is not JSON at all |
| AI intake validation | backend/src/lib/ollama.test.ts | falls back to manual when the AI service is unreachable |
| AI intake validation | backend/src/lib/ollama.test.ts | does not call the AI at all when it is disabled |
| AI intake validation | backend/src/lib/ollama.test.ts | marks null fields as inferred and fills safe defaults |
| AI intake validation | backend/src/lib/ollama.test.ts | resets invented numbers and quality, and derives the provider from the model name |
| Hosted AI intake | backend/src/lib/ollama.groq.test.ts | calls Groq when GROQ_API_KEY is set and reads the answer |
| Hosted AI intake | backend/src/lib/ollama.groq.test.ts | falls back to the manual form when Groq returns an error |

## What the tests prove

- **Cost math is checked against hand-calculated values.** 10,000 requests with 1,000 input and 500 output tokens cost $70 on GPT-6.2 Sol ($20 input plus $50 output) and $280 on Claude Fable 5.2 ($80 plus $200).
- **Batch savings are exact.** 5,000 batch-eligible requests with 500 input and 200 output tokens on GPT-6.2 Sol save $7.50 ($2.50 on input plus $5.00 on output).
- **No double-counting.** For every lever that applies, its starting cost equals the cost left by the previous lever, and the baseline minus the sum of all savings equals the final optimized cost.
- **Caching is not stacked on batch traffic.** When all traffic is batch-eligible, caching is not applied. Caching also needs a prompt of at least 1,024 tokens.
- **The committed-capacity discount is exactly 20%.**
- **LLM output is validated.** JSON that does not match the schema, text that is not JSON, an unreachable AI service and a disabled AI service all return a clear fallback to manual entry. When AI is disabled, the AI is not called at all. Null fields are filled with safe defaults and marked as inferred, and the grounding step resets values the user never stated.

## What is not covered by automated tests

- The UI, the Supabase routes, the Resend email and the share and Open Graph routes are checked by hand on the live site (see docs/SCREENSHOTS.md).
- The real LLM is never called in tests. A fake response is used, so the tests do not need Ollama or any API key.