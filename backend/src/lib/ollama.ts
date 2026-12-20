import { z } from 'zod';
import { groundWorkload } from './grounding.js';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:1.5b';
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 60000);
const MAX_LINES = 10;
const GROQ_URL = process.env.GROQ_URL || 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

const PROVIDERS = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'] as const;
const TASKS = ['chat', 'classification', 'summarization', 'code_generation', 'rag_qa', 'agentic'] as const;
const QUALITY = ['must_stay_frontier', 'good_enough', 'cheapest_that_works'] as const;

const count = z.number().finite().nonnegative().nullish();
const percent = z.number().finite().min(0).max(100).nullish();

// The model may leave any field null; code fills defaults and marks those fields as inferred.
const RawWorkloadSchema = z.object({
  provider: z.enum(PROVIDERS).nullish(),
  modelId: z.string().max(100).nullish(),
  monthlyRequests: count,
  avgInputTokens: count,
  avgOutputTokens: count,
  taskType: z.enum(TASKS).nullish(),
  qualityRequirement: z.enum(QUALITY).nullish(),
  repeatedPrefixPercent: percent,
  batchEligiblePercent: percent,
});

const RawResponseSchema = z.object({
  workloads: z.array(RawWorkloadSchema).min(1).max(MAX_LINES),
});

const DEFAULTS = {
  provider: 'openai',
  modelId: '',
  monthlyRequests: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 300,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixPercent: 0,
  batchEligiblePercent: 0,
} as const;

export interface ExtractedWorkload {
  provider: (typeof PROVIDERS)[number];
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: (typeof TASKS)[number];
  qualityRequirement: (typeof QUALITY)[number];
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
  inferredFields: string[];
}

export type ExtractionFailureReason = 'disabled' | 'timeout' | 'unavailable' | 'invalid_output';

export type ExtractionResult =
  | { success: true; workloads: ExtractedWorkload[]; originalText: string }
  | { success: false; reason: ExtractionFailureReason; message: string; originalText: string };

const SYSTEM_PROMPT = `You extract LLM workload details from a plain-English description.
Return ONLY a JSON object: {"workloads":[{...}]} with one object per workload line.
Each object has these keys:
provider: one of ${PROVIDERS.join(', ')}
modelId: model name if stated (e.g. "gpt-4o")
monthlyRequests: requests per month (number)
avgInputTokens: average input tokens per request (number)
avgOutputTokens: average output tokens per request (number)
taskType: one of ${TASKS.join(', ')}
qualityRequirement: one of ${QUALITY.join(', ')}
repeatedPrefixPercent: 0-100, share of input that is a repeated system prompt or shared context
batchEligiblePercent: 0-100, share of requests that can wait 24 hours
RULES:
- If a value is NOT stated or clearly implied, use null. Never guess.
- Do NOT calculate costs, savings or recommendations. Extraction only.
- A description with several jobs MUST produce one object per job.
- Output JSON only, no explanation.

EXAMPLE
Input: We run a chatbot on gpt-4o-mini, 10k chats a month, and a nightly job on claude-3-haiku summarising 5k documents.
Output: {"workloads":[{"provider":"openai","modelId":"gpt-4o-mini","monthlyRequests":10000,"avgInputTokens":null,"avgOutputTokens":null,"taskType":"chat","qualityRequirement":null,"repeatedPrefixPercent":null,"batchEligiblePercent":null},{"provider":"anthropic","modelId":"claude-3-haiku","monthlyRequests":5000,"avgInputTokens":null,"avgOutputTokens":null,"taskType":"summarization","qualityRequirement":null,"repeatedPrefixPercent":null,"batchEligiblePercent":0}]}`;

function applyDefaults(raw: z.infer<typeof RawWorkloadSchema>): ExtractedWorkload {
  const inferredFields: string[] = [];
  const out: Record<string, unknown> = {};
  const source = raw as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    const value = source[key];
    if (value === null || value === undefined || value === '') {
      out[key] = fallback;
      inferredFields.push(key);
    } else {
      out[key] = value;
    }
  }
  return { ...(out as Omit<ExtractedWorkload, 'inferredFields'>), inferredFields };
}

function fail(reason: ExtractionFailureReason, message: string, originalText: string): ExtractionResult {
  return { success: false, reason, message, originalText };
}

export async function extractWorkloads(text: string): Promise<ExtractionResult> {
  if (process.env.AI_ENABLED === 'false') {
    return fail('disabled', 'AI intake is turned off. Please fill in the form manually.', text);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const groqKey = process.env.GROQ_API_KEY;
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ];
    const response = groqKey
      ? await fetch(GROQ_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey}` },
          signal: controller.signal,
          body: JSON.stringify({
            model: GROQ_MODEL,
            temperature: 0,
            max_tokens: 2000,
            response_format: { type: 'json_object' },
            ...(GROQ_MODEL.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
            messages,
          }),
        })
      : await fetch(`${OLLAMA_URL}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: OLLAMA_MODEL,
            stream: false,
            format: 'json',
            options: { temperature: 0, num_predict: 800 },
            messages,
          }),
        });
    if (!response.ok) {
      return fail('unavailable', 'The AI service is not available right now. Please fill in the form manually.', text);
    }

    const body = (await response.json()) as {
      message?: { content?: string };
      choices?: { message?: { content?: string } }[];
    };
    const content = groqKey ? body.choices?.[0]?.message?.content : body.message?.content;
    if (!content) {
      return fail('invalid_output', 'The AI returned an empty answer. Please fill in the form manually.', text);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return fail('invalid_output', 'The AI returned data we could not read. Please fill in the form manually.', text);
    }

    const validated = RawResponseSchema.safeParse(parsed);
    if (!validated.success) {
      return fail('invalid_output', 'The AI returned incomplete data. Please fill in the form manually.', text);
    }

    return { success: true, workloads: validated.data.workloads.map((w) => groundWorkload(applyDefaults(w), text)), originalText: text };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return fail('timeout', 'The AI took too long to answer. Please fill in the form manually.', text);
    }
    return fail('unavailable', 'The AI service is not available right now. Please fill in the form manually.', text);
  } finally {
    clearTimeout(timer);
  }
}