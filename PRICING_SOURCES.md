# CostForge - Pricing Sources

All pricing data is sourced from official provider documentation. This document tracks when each price was verified.

## OpenAI

**Source**: https://openai.com/api/pricing/
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) | Cache Write | Cache Read | Batch Input | Batch Output |
|-------|-------------|---------------|-------------|------------|-------------|--------------|
| GPT-4o | $2.50 | $10.00 | $12.50 | $1.25 | $1.25 | $5.00 |
| GPT-4o-mini | $0.15 | $0.60 | $0.375 | $0.0375 | $0.075 | $0.30 |
| GPT-4 Turbo | $10.00 | $30.00 | - | - | $5.00 | $15.00 |
| o1 | $15.00 | $60.00 | $7.50 | $7.50 | - | - |
| o1-mini | $1.50 | $6.00 | $0.75 | $0.75 | - | - |

## Anthropic

**Source**: https://www.anthropic.com/pricing
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) | Cache Write | Cache Read | Batch Input | Batch Output |
|-------|-------------|---------------|-------------|------------|-------------|--------------|
| Claude 3.5 Sonnet | $3.00 | $15.00 | $3.75 | $0.30 | $1.50 | $7.50 |
| Claude 3.5 Haiku | $0.80 | $4.00 | $1.00 | $0.08 | $0.40 | $2.00 |
| Claude 3 Opus | $15.00 | $75.00 | $18.75 | $1.50 | - | - |

## Google Gemini

**Source**: https://ai.google.dev/pricing
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) | Cache Write | Cache Read |
|-------|-------------|---------------|-------------|------------|
| Gemini 1.5 Pro | $1.25 | $5.00 | $2.50 | $0.3125 |
| Gemini 1.5 Flash | $0.075 | $0.30 | $0.1875 | $0.01875 |
| Gemini 2.0 Flash | $0.10 | $0.40 | - | - |

## Mistral AI

**Source**: https://mistral.ai/pricing
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) |
|-------|-------------|---------------|
| Mistral Large 2 | $2.00 | $6.00 |
| Mistral Small | $0.20 | $0.60 |
| Codestral | $0.30 | $0.90 |

## DeepSeek

**Source**: https://platform.deepseek.com/api-docs/pricing/
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) | Cache Write | Cache Read |
|-------|-------------|---------------|-------------|------------|
| DeepSeek Chat | $0.14 | $0.28 | $0.14 | $0.014 |
| DeepSeek Reasoner | $0.55 | $2.19 | $0.55 | $0.14 |

## Groq (Hosted Open-Weight Models)

**Source**: https://wow.groq.com/pricing/
**Verified**: December 2024

| Model | Input ($/1M) | Output ($/1M) |
|-------|-------------|---------------|
| Llama 3.3 70B | $0.59 | $0.79 |
| Llama 3.1 8B | $0.05 | $0.08 |
| Mixtral 8x7B | $0.24 | $0.24 |

## Notes

1. All prices in USD
2. Batch pricing typically offers 50% discount
3. Cache pricing varies significantly between providers
4. Prices are subject to change - verify before important decisions

## Update Process

1. Check each provider's pricing page monthly
2. Update the verification date
3. Update model data in `frontend/src/lib/models.ts`
4. Run tests to verify calculations still work
