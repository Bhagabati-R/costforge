# Introducing CostForge: Stop Overpaying for LLM APIs

## The Problem

Every day, companies spend thousands of dollars on LLM API calls. But here's the uncomfortable truth: most of them are overpaying.

- Using GPT-4 for simple classification tasks that Haiku could handle
- Ignoring prompt caching (90% savings on repeated prefixes)
- Missing out on batch processing discounts (50% off for non-urgent requests)
- No visibility into where their money is actually going

We built CostForge to solve this problem.

## What is CostForge?

CostForge is a free, open-source LLM cost optimizer. It analyzes your AI workloads and shows you exactly how much you could save through:

1. **Smart Model Selection** - Find cheaper models that meet your quality requirements
2. **Prompt Caching** - Identify opportunities to cache repeated prefixes
3. **Batch Processing** - Flag non-urgent requests eligible for batch discounts
4. **Intelligent Routing** - Route simple requests to smaller models

## How It Works

1. **Describe your workload** - Enter your usage manually or describe it in plain English
2. **Get instant analysis** - We calculate your current costs using official provider pricing
3. **See recommendations** - Get specific model alternatives with quality scores
4. **Understand your savings** - Transparent breakdown of where savings come from
5. **Save and share** - Get a shareable report with all recommendations

## Why We Built This

We've seen too many teams surprised by their monthly LLM bills. They don't know:
- Which models they're actually using
- Whether cheaper alternatives exist
- How much they could save with simple optimizations

CostForge makes this invisible cost visible. No login required. No sales pitch. Just honest calculations.

## Supported Providers

- **OpenAI** (current models are listed in MODEL_TIERS.md)
- **Anthropic** (Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus)
- **Google** (Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini 2.0 Flash)
- **Mistral AI** (Mistral Large 2, Mistral Small, Codestral)
- **DeepSeek** (DeepSeek Chat, DeepSeek Reasoner)
- **Groq** (Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B)

## Try It Now

Visit [costforge.io](https://costforge.io) and analyze your LLM costs in under 2 minutes.

## Open Source

CostForge is fully open source. Check out the code on [GitHub](https://github.com/yourorg/costforge).

---

*Built by the CostForge team. We believe transparency leads to better decisions.*
