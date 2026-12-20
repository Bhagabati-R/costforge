# Pricing Sources

All prices are USD per 1 million tokens, copied from each provider's own pricing page.
**Date checked: 2026-12-20.** Prices change often, so recheck before relying on them.

| Provider | Source page | Models used |
|---|---|---|
| OpenAI | OpenAI Developers, API Pricing page (URL: `[ADD ADDRESS FROM BROWSER]`) | gpt-6.3-astra, gpt-6.2-sol, gpt-6-luna |
| Anthropic | Claude Platform docs, Pricing page (URL: `[ADD ADDRESS FROM BROWSER]`) | Claude Fable 5.2, Sonnet 5.5, Haiku 5.5 |
| Google | https://ai.google.dev/gemini-api/docs/pricing | Gemini Carbon, 3.8 Flash, 3.5 Flash-Lite |
| Mistral | https://docs.mistral.ai/inference/pricing | Mistral Large 4, Mistral 5 Flash, Mistral 5 Nano |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | DeepSeek V4 Pro, DeepSeek Flash |
| Groq | https://console.groq.com/docs/models | Qwen3.8-27B (preview), GPT OSS 120B, GPT OSS 20B |

## Prices used (input / output, standard rate)

| Model | Input | Output | Cached input | Cache write | Batch in / out |
|---|---|---|---|---|---|
| GPT-6.3 Astra | $8.00 | $40.00 | $0.40 | $10.00 (30 min) | $5.60 / $28.00 (derived) |
| GPT-6.2 Sol | $2.00 | $10.00 | $0.10 | $2.50 | $1.40 / $7.00 (derived) |
| GPT-6 Luna | $0.10 | $0.50 | $0.01 | $0.125 | $0.07 / $0.35 (derived) |
| Claude Fable 5.2 | $8.00 | $40.00 | $0.20 | $10.00 (5 min) | $4.00 / $20.00 |
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 | $2.50 | $1.00 / $5.00 |
| Claude Haiku 5.5 | $0.10 | $0.50 | $0.01 | $0.125 | $0.05 / $0.25 |
| Gemini Carbon | $4.00 | $20.00 | $0.20 | none (input price used) | $2.00 / $10.00 (derived) |
| Gemini 3.8 Flash | $0.75 | $3.75 | $0.075 | none (input price used) | $0.375 / $1.875 (derived) |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.03 | none (input price used) | $0.15 / $1.25 (derived) |
| Mistral Large 4 | $0.70 | $2.10 | $0.07 | none shown | not confirmed |
| Mistral 5 Flash | $0.21 | $0.60 | $0.025 | none shown | not confirmed |
| Mistral 5 Nano | $0.105 | $0.30 | $0.0125 | none shown | not confirmed |
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 | none shown | not listed |
| DeepSeek Flash | $0.30 | $1.20 | $0.006 | none shown | not listed |
| Qwen3.8-27B (preview) | $0.80 | $4.00 | not shown | not shown | not shown |
| GPT OSS 120B | $0.33 | $0.71 | not shown | not shown | not shown |
| GPT OSS 20B | $0.17 | $0.36 | not shown | not shown | not shown |

## Choices and things to know

**Rule for missing data:** where a page shows no cache or batch price, CostForge marks the feature unsupported and claims no savings. It never guesses.

**OpenAI**
- Short-context rates are used (up to 272,000 input tokens). Above that, higher "Long" rates apply to the whole request.
- Batch prices are derived from the page's statement that eligible background requests cost 30% less than Standard (2-hour window). The Batch/Flex tab was not captured, so **recheck** this.
- Regional processing adds 10% and is not included.
- GPT-6.1 Terra ($1 / $5) exists but is skipped to keep three clear tiers.

**Anthropic**
- Cache write price is the 5-minute write rate.
- Haiku 5.5 prices apply to prompts up to 100,000 tokens. Longer prompts cost more.
- Claude 4.7 and later models use a newer tokenizer that produces about 30% more tokens for the same text, so a team's token counts can differ by model.
- Claude Opus 5.5 ($4 / $20) is skipped to keep three clear tiers.

**Google**
- Gemini 3.8 Flash is $0.75 / $3.75 only through 2026-12-31. From 2027-01-01 it is $1.50 / $7.50.
- Batch prices are derived from the page's 50% batch discount statement.
- Gemini Carbon uses implicit caching with no cache-write fee today. From 2027-01-12, cache writes on Gemini 4 models cost 1.25x the input price.

**Mistral**
- Standard rates are used. Batch savings are not claimed because the batch tab was not captured.
- Third-party sites quoted different numbers for Large 4 and Small 4. The official page is used.

**DeepSeek**
- Peak rates are used. Off-peak rates are exactly half.
- The page lists only two models, so DeepSeek has no mid-tier model here.

**Groq**
- Third-party sites quoted wrong prices for GPT OSS models. The official page is used.
- Llama and Mixtral models were removed because Groq now lists them as "Contact Sales" with no public price.
- Qwen3.8-27B is a preview model and may be discontinued at short notice.
