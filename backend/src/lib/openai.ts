import OpenAI from 'openai';
import { z } from 'zod';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const ExtractionSchema = z.object({
  workloads: z.array(z.object({
    provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
    modelId: z.string(),
    monthlyRequests: z.number(),
    avgInputTokens: z.number(),
    avgOutputTokens: z.number(),
    taskType: z.enum(['chat', 'classification', 'summarization', 'code_generation', 'rag_qa', 'agentic']),
    qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
    repeatedPrefixPercent: z.number(),
    batchEligiblePercent: z.number(),
  })),
});

export async function extractWorkloads(text: string) {
  const prompt = `You are an expert at analyzing LLM usage patterns and extracting structured workload information.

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

User description: ${text}

Return ONLY valid JSON with a "workloads" array. Make reasonable inferences for missing values.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 2000,
      temperature: 0.3,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    const parsed = JSON.parse(content);
    const validated = ExtractionSchema.parse(parsed);
    
    return {
      success: true,
      workloads: validated.workloads,
      originalText: text,
    };
  } catch (error) {
    console.error('OpenAI extraction error:', error);
    return {
      success: false,
      workloads: [],
      originalText: text,
      error: 'Failed to extract workloads',
    };
  }
}
