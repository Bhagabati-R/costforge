# CostForge - AI Extraction Prompts

This document contains the prompts used for AI-powered workload extraction.

## Workload Extraction Prompt

```
You are an expert at analyzing LLM usage patterns and extracting structured workload information.

Given a natural language description of someone's LLM usage, extract workloads with the following information:
- provider: one of "openai", "anthropic", "google", "mistral", "deepseek", "groq"
- modelId: the specific model identifier (e.g., "gpt-4o", "claude-3-5-sonnet-20241022")
- monthlyRequests: estimated monthly number of requests
- avgInputTokens: average input tokens per request
- avgOutputTokens: average output tokens per request
- taskType: one of "chat", "classification", "summarization", "code_generation", "rag_qa", "agentic"
- qualityRequirement: one of "must_stay_frontier", "good_enough", "cheapest_that_works"
- repeatedPrefixPercent: percentage of input that is repeated (system prompts, context)
- batchEligiblePercent: percentage of requests that can wait 24 hours

## Instructions:
1. Extract as many workloads as mentioned in the text
2. If a value is not explicitly stated, make a reasonable inference and mark it as inferred
3. Use defaults only when necessary:
   - qualityRequirement: "good_enough"
   - repeatedPrefixPercent: 10
   - batchEligiblePercent: 0
4. Match model names to official identifiers
5. Be conservative with token estimates

## Output Format:
Return a JSON object with a "workloads" array containing the extracted workloads.

Example input: "We use GPT-4 for customer support chat, about 50,000 messages per month"

Example output:
{
  "workloads": [{
    "provider": "openai",
    "modelId": "gpt-4o",
    "monthlyRequests": 50000,
    "avgInputTokens": 500,
    "avgOutputTokens": 200,
    "taskType": "chat",
    "qualityRequirement": "good_enough",
    "repeatedPrefixPercent": 20,
    "batchEligiblePercent": 0,
    "inferred": {
      "modelId": true,
      "avgInputTokens": true,
      "avgOutputTokens": true,
      "repeatedPrefixPercent": true
    }
  }]
}
```

## Output Schema (Zod)

```typescript
const ExtractedWorkloadSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string(),
  monthlyRequests: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum(['chat', 'classification', 'summarization', 'code_generation', 'rag_qa', 'agentic']),
  qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchEligiblePercent: z.number().min(0).max(100),
  inferred: z.record(z.boolean()).optional(),
});

const ExtractionResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema),
});
```

## Error Handling

When extraction fails:
1. Return a clear error message
2. Suggest the manual workload form
3. Log the error for debugging
4. Do not silently invent values

## Rate Limiting

- Maximum 10 extraction requests per IP per hour
- Maximum input text length: 2000 characters
- Daily spending cap: $5 total for all AI operations
