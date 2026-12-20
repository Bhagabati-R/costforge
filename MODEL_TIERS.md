# Model Tiers

Tiers and quality scores are **our own judgment calls**. They are not benchmark results and not from any pricing page. Prices are separate and come from official sources (see PRICING_SOURCES.md).

## How tiers are used
- `frontier`: used for "must stay frontier" workloads (score of 90 or more on the task).
- `mid-tier` and `efficient`: candidates for "good enough" (score of 80 or more) and "cheapest that works" (score of 70 or more).

## Tier per provider

| Provider | Frontier | Mid-tier | Efficient |
|---|---|---|---|
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna |
| Anthropic | Claude Fable 5.2 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| Google | Gemini Carbon | Gemini 3.8 Flash | Gemini 3.5 Flash-Lite |
| Mistral | Mistral Large 4 | Mistral 5 Flash | Mistral 5 Nano |
| DeepSeek | DeepSeek V4 Pro | none listed | DeepSeek Flash |
| Groq | none | Qwen3.8-27B (preview), GPT OSS 120B | GPT OSS 20B |

## Judgment calls
- **Skipped models:** where a provider has more than three current models, the most distinct three were kept. Skipped: OpenAI GPT-6.1 Terra, Anthropic Claude Opus 5.5, Google Gemini Neon (too close to Carbon in price), Mistral Small 4 and Magistral (older or specialist), and the GLM and DeepSeek models hosted by Mistral (they belong to other providers).
- **Newest generation:** Mistral 5 Flash and Nano were chosen over the older Small 4.
- **DeepSeek:** only two models are listed, so there is no invented mid-tier.
- **Groq:** no model is tagged frontier. Qwen3.8-27B is the priciest public Groq model, but it is a small preview model, so it is tagged mid-tier on quality.
- **Quality scores** (0 to 100, per task type): flagship models score 90 or more, so they qualify as frontier. Mid-tier models are in the low to high 80s, and efficient models in the 60s to low 80s. Mistral Large 4 and DeepSeek V4 Pro sit just above 90 on most tasks. These numbers are estimates, so treat close calls with care.
- **Placeholders:** `contextWindow`, `cacheMinTokens` and `maxBatchSize` are placeholders, not taken from pricing pages.

## Known limits
- Scores should be revisited with real benchmark or evaluation data.
- Prices change often, so recheck them before relying on any savings estimate.
