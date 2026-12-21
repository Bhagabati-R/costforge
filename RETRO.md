# Retrospective — CostForge LLM Cost Optimizer

## 1. Hardest Bug and How It Was Found

The most challenging bug was in the cost calculation engine where optimization savings were being double-counted. When a user had both a repeated prefix (eligible for caching) and batch-eligible requests, the savings percentages were being applied to the full baseline cost independently, resulting in inflated total savings.

**How I found it:** While writing unit tests for the optimization pipeline, I created a test case with 30% repeated prefix and 50% batch-eligible requests. The calculated savings exceeded 80%, which was mathematically impossible given the individual lever savings. Tracing through the code, I discovered that each optimization step was applying its savings ratio to the original baseline cost instead of the running cost after previous optimizations.

**The fix:** I restructured the pipeline to pass the current cost through each optimization step sequentially. Each lever now calculates its savings on the remaining cost after previous optimizations have been applied. I also added a specific unit test that verifies total savings never exceed the theoretical maximum for any combination of levers.

---

## 2. A Decision Reversed During Development

**Initial decision:** I first built the plain-English intake on a paid OpenAI model (GPT-4o-mini), protected by a hard daily spending cap, because it was the quickest way to get structured JSON.

**First reversal (Day 3):** I replaced it with a local Ollama model (qwen2.5:1.5b) and removed the OpenAI dependency. A local model has no per-request bill, which fits the assignment's rule that a visitor must never run up more than $5 a day. The trade-off was quality: the small model invented values, such as a wrong provider or a 100% batch share. So I added a grounding step that resets any number missing from the user's text and flags it for review.

**Second reversal (Day 4):** When I deployed, I found that Ollama cannot run on a free host, so the live demo could only show a manual-form message. I added an optional hosted Groq path, used only when a Groq key is set, and kept Ollama as the local default. The schema checks, the grounding step and the manual fallback stayed the same for both paths.
## 3. How the Intake Prompt Evolved

**Initial prompt:**
```
Extract LLM workload information from this text and return JSON with provider, model, requests, and tokens.
```

**Failing input:** "We use GPT for chatbots"

The model returned invented values: `{"provider": "openai", "modelId": "gpt-4", "monthlyRequests": 10000, "avgInputTokens": 500}` - all fabricated from a vague description.

**Second iteration:** I added explicit instructions not to invent values:
```
Do not invent values. If information is missing, mark it as null.
```

**Failing input:** "Customer support with Claude, high volume"

The model still invented: `{"provider": "anthropic", "monthlyRequests": 50000}` - "high volume" was interpreted as a specific number.

**Final prompt evolution:** I restructured to require explicit inference marking:
```
For each field, set "inferred": true if you made an assumption. Use these defaults only when necessary:
- qualityRequirement: "good_enough" (inferred)
- repeatedPrefixPercent: 10 (inferred)
- batchEligiblePercent: 0 (inferred)
Never infer specific numbers from vague terms like "high volume" or "many requests".
```

The schema now includes an `inferred` object that flags which values were guessed, allowing users to review and correct before calculating costs.

---

## 4. AI Coding Tools Used

**Tools used:**
- GitHub Copilot for boilerplate React component patterns
- ChatGPT for researching provider pricing pages
- Kiro (the agent building this) for code generation and architecture decisions

**What I didn't trust:**
- Copilot's suggestions for the cost calculation formulas - it frequently mixed up the order of operations for caching and batch pricing
- AI-generated pricing data - I always verified against official provider documentation

**Real AI mistake caught:**
Copilot suggested this formula for prompt caching savings:
```javascript
const cacheSavings = totalInputTokens * (repeatedPrefixPercent / 100) * (model.pricing.inputPerMillion - model.pricing.cacheReadPerMillion);
```

This is wrong because it applies the full input price difference to all repeated tokens. In reality, you only get cache read pricing on cache hits (typically 90%), and you must pay a cache write cost for the initial write. The correct formula must account for:
1. Cache write cost (one-time per unique prefix)
2. Cache read cost (for hits)
3. Regular input cost (for non-cached portion and cache misses)

I caught this during unit testing when the savings didn't match my manual calculations.

---

## 5. Self-Rating

**Discipline: 8/10**
I maintained consistent commit messages using Conventional Commits format and kept the BUILD_LOG updated. I could have been more disciplined about writing tests before implementation (TDD approach).

**Code Quality: 8/10**
The codebase follows TypeScript best practices, uses strict typing, and has clear separation of concerns between UI, business logic, and API layers. The cost engine is fully deterministic and testable. Some components could benefit from further decomposition.

**Design Sense: 7/10**
The UI follows a clean, professional fintech aesthetic with consistent spacing and typography. The dashboard is functional but could benefit from better chart visualizations. The mobile responsiveness works but wasn't prioritized enough.

**Problem-Solving: 9/10**
Successfully navigated complex requirements around optimization lever interactions, handled edge cases for partial data, and implemented a robust fallback system for AI failures. The spending cap implementation correctly handles concurrent requests.

**Product Thinking: 8/10**
The application addresses a real pain point (LLM cost visibility), requires no login, delivers immediate value, and captures leads only after proving utility. The savings thresholds for different messaging ($1000+ for Meterline pitch, <$50 for efficiency acknowledgment) show consideration of user context. Could have explored more viral sharing mechanisms.
