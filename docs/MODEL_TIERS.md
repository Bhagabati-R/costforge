# CostForge - Model Quality Tiers

This document explains how models are categorized into quality tiers for different task types.

## Quality Tier Definitions

### Frontier Tier
Best-in-class models with highest capability scores. Suitable for:
- Complex reasoning tasks
- High-stakes decision making
- Tasks requiring nuanced understanding
- Production systems where quality is paramount

### Mid-Tier
Strong performance at lower cost. Suitable for:
- Most production workloads
- Tasks with moderate complexity
- Cost-conscious applications

### Efficient Tier
Good enough for many tasks at lowest cost. Suitable for:
- High-volume, low-stakes tasks
- Classification and extraction
- Simple summarization
- Cost-critical applications

## Task-Specific Quality Scores

Scores are based on public benchmarks and leaderboards. Scale: 0-100

| Model | Chat | Classification | Summarization | Code | RAG/Q&A | Agentic |
|-------|------|----------------|---------------|------|---------|---------|
| GPT-4o | 95 | 92 | 94 | 93 | 94 | 92 |
| GPT-4o-mini | 85 | 88 | 86 | 82 | 85 | 78 |
| Claude 3.5 Sonnet | 96 | 95 | 95 | 95 | 94 | 94 |
| Claude 3.5 Haiku | 86 | 88 | 85 | 84 | 85 | 80 |
| Gemini 1.5 Pro | 93 | 91 | 93 | 90 | 95 | 88 |
| Gemini 1.5 Flash | 85 | 86 | 84 | 82 | 88 | 78 |

## Sources

Quality scores are derived from:
- [LMSYS Chatbot Arena](https://chat.lmsys.org/)
- [OpenAI Evals](https://github.com/openai/evals)
- [Anthropic Model Card](https://www.anthropic.com/model-card)
- [Google AI Model Documentation](https://ai.google.dev/models)
- [MMLU Benchmark](https://paperswithcode.com/dataset/mmlu)

## Quality Requirements Mapping

### "Must Stay Frontier"
Minimum score: 90
Allowed tiers: Frontier only

### "Good Enough"
Minimum score: 80
Allowed tiers: Frontier, Mid-Tier

### "Cheapest That Works"
Minimum score: 70 (configurable)
Allowed tiers: All tiers

## Human Judgment Notes

Some subjective decisions were made:
1. **Code Generation**: Models specialized for code (Codestral) score higher for code tasks despite lower general scores
2. **RAG/Q&A**: Models with larger context windows receive slight bonuses for RAG tasks
3. **Agentic**: Models with better tool use and multi-step reasoning score higher

## Updating This Document

When adding new models:
1. Check official benchmarks and leaderboards
2. Update pricing in PRICING_SOURCES.md
3. Assign quality scores for each task type
4. Document any subjective decisions
