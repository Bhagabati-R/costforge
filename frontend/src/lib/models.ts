// ============================================
// CostForge - Model Data & Pricing
// ============================================
// IMPORTANT: All prices come from each provider's official pricing page.
// See PRICING_SOURCES.md for source URLs, dates and the choices made.
// Prices are in USD per 1 million tokens. Checked 2026-12-20.
//
// NOT from pricing pages (our own estimates, see MODEL_TIERS.md):
//   - taskQualityScores
//   - qualityTier
//   - contextWindow, cacheMinTokens, maxBatchSize (placeholders)
//
// Where a provider shows no cache or batch price, supportsCaching /
// supportsBatch is false and the price fields repeat the standard
// price, so no savings are ever claimed for them.

import type { LLMProvider, Model, QualityTier, TaskType, QualityRequirement } from '../types';

type Scores = Model['taskQualityScores'];

const scores = (
  chat: number,
  classification: number,
  summarization: number,
  code_generation: number,
  rag_qa: number,
  agentic: number
): Scores => ({ chat, classification, summarization, code_generation, rag_qa, agentic });

// ============================================
// OPENAI MODELS
// ============================================
// Source: OpenAI API pricing page (short-context rates, up to 272,000 input tokens)
// Cache write = 30-minute write price.
// Batch = 30% below Standard (page statement for eligible background requests,
// 2-hour window). Batch/Flex tab was not captured: needs recheck.

const openaiModels: Model[] = [
  {
    id: 'gpt-6.3-astra',
    name: 'gpt-6.3-astra',
    displayName: 'GPT-6.3 Astra',
    provider: 'openai',
    qualityTier: 'frontier',
    contextWindow: 272000,
    pricing: {
      inputPerMillion: 8.0,
      outputPerMillion: 40.0,
      cacheWritePerMillion: 10.0,
      cacheReadPerMillion: 0.4,
      batchInputPerMillion: 5.6,
      batchOutputPerMillion: 28.0,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(95, 92, 94, 93, 94, 92),
    available: true,
  },
  {
    id: 'gpt-6.2-sol',
    name: 'gpt-6.2-sol',
    displayName: 'GPT-6.2 Sol',
    provider: 'openai',
    qualityTier: 'mid-tier',
    contextWindow: 272000,
    pricing: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
      cacheWritePerMillion: 2.5,
      cacheReadPerMillion: 0.1,
      batchInputPerMillion: 1.4,
      batchOutputPerMillion: 7.0,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(88, 88, 88, 86, 88, 84),
    available: true,
  },
  {
    id: 'gpt-6-luna',
    name: 'gpt-6-luna',
    displayName: 'GPT-6 Luna',
    provider: 'openai',
    qualityTier: 'efficient',
    contextWindow: 272000,
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cacheWritePerMillion: 0.125,
      cacheReadPerMillion: 0.01,
      batchInputPerMillion: 0.07,
      batchOutputPerMillion: 0.35,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(82, 86, 84, 78, 82, 72),
    available: true,
  },
];

// ============================================
// ANTHROPIC MODELS
// ============================================
// Source: Claude Platform docs, Pricing page. Cache write = 5-minute write.
// Haiku 5.5 prices apply to prompts up to 100,000 tokens (longer: higher rate).
// Note: newer Claude models use a tokenizer that produces about 30% more tokens
// for the same text, so token counts can differ by model.

const anthropicModels: Model[] = [
  {
    id: 'claude-fable-5-2',
    name: 'claude-fable-5-2',
    displayName: 'Claude Fable 5.2',
    provider: 'anthropic',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 8.0,
      outputPerMillion: 40.0,
      cacheWritePerMillion: 10.0,
      cacheReadPerMillion: 0.2,
      batchInputPerMillion: 4.0,
      batchOutputPerMillion: 20.0,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(95, 92, 95, 94, 95, 94),
    available: true,
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'claude-sonnet-5-5',
    displayName: 'Claude Sonnet 5.5',
    provider: 'anthropic',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
      cacheWritePerMillion: 2.5,
      cacheReadPerMillion: 0.1,
      batchInputPerMillion: 1.0,
      batchOutputPerMillion: 5.0,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(89, 88, 89, 88, 88, 86),
    available: true,
  },
  {
    id: 'claude-haiku-5-5',
    name: 'claude-haiku-5-5',
    displayName: 'Claude Haiku 5.5',
    provider: 'anthropic',
    qualityTier: 'efficient',
    contextWindow: 100000,
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cacheWritePerMillion: 0.125,
      cacheReadPerMillion: 0.01,
      batchInputPerMillion: 0.05,
      batchOutputPerMillion: 0.25,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(82, 86, 84, 78, 82, 72),
    available: true,
  },
];

// ============================================
// GOOGLE MODELS
// ============================================
// Source: Gemini Developer API pricing page.
// Batch = 50% of Standard (page statement; batch tabs not captured).
// Cache write = input price (no cache-write fee today; from 2027-01-12 cache
// writes on Gemini 4 models cost 1.25x input).
// Gemini 3.8 Flash is $0.75 / $3.75 only through 2026-12-31; from 2027-01-01 it
// is $1.50 / $7.50.

const googleModels: Model[] = [
  {
    id: 'gemini-4-carbon',
    name: 'gemini-4-carbon',
    displayName: 'Gemini Carbon',
    provider: 'google',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 4.0,
      outputPerMillion: 20.0,
      cacheWritePerMillion: 4.0,
      cacheReadPerMillion: 0.2,
      batchInputPerMillion: 2.0,
      batchOutputPerMillion: 10.0,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(94, 91, 94, 92, 94, 91),
    available: true,
  },
  {
    id: 'gemini-3.8-flash',
    name: 'gemini-3.8-flash',
    displayName: 'Gemini 3.8 Flash',
    provider: 'google',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.75,
      outputPerMillion: 3.75,
      cacheWritePerMillion: 0.75,
      cacheReadPerMillion: 0.075,
      batchInputPerMillion: 0.375,
      batchOutputPerMillion: 1.875,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(88, 88, 88, 85, 88, 83),
    available: true,
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'gemini-3.5-flash-lite',
    displayName: 'Gemini 3.5 Flash-Lite',
    provider: 'google',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.3,
      outputPerMillion: 2.5,
      cacheWritePerMillion: 0.3,
      cacheReadPerMillion: 0.03,
      batchInputPerMillion: 0.15,
      batchOutputPerMillion: 1.25,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: scores(80, 85, 82, 76, 80, 70),
    available: true,
  },
];

// ============================================
// MISTRAL MODELS
// ============================================
// Source: Mistral docs, Pricing page (standard rates).
// Cache write = input price (no cache-write fee shown).
// Batch tab not captured: batch marked unsupported (no savings claimed).

const mistralModels: Model[] = [
  {
    id: 'mistral-large-4',
    name: 'mistral-large-4',
    displayName: 'Mistral Large 4',
    provider: 'mistral',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.7,
      outputPerMillion: 2.1,
      cacheWritePerMillion: 0.7,
      cacheReadPerMillion: 0.07,
      batchInputPerMillion: 0.7,
      batchOutputPerMillion: 2.1,
    },
    supportsCaching: true,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 1024,
    taskQualityScores: scores(91, 90, 91, 90, 91, 88),
    available: true,
  },
  {
    id: 'mistral-5-flash',
    name: 'mistral-5-flash',
    displayName: 'Mistral 5 Flash',
    provider: 'mistral',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.21,
      outputPerMillion: 0.6,
      cacheWritePerMillion: 0.21,
      cacheReadPerMillion: 0.025,
      batchInputPerMillion: 0.21,
      batchOutputPerMillion: 0.6,
    },
    supportsCaching: true,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 1024,
    taskQualityScores: scores(82, 84, 83, 80, 82, 76),
    available: true,
  },
  {
    id: 'mistral-5-nano',
    name: 'mistral-5-nano',
    displayName: 'Mistral 5 Nano',
    provider: 'mistral',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.105,
      outputPerMillion: 0.3,
      cacheWritePerMillion: 0.105,
      cacheReadPerMillion: 0.0125,
      batchInputPerMillion: 0.105,
      batchOutputPerMillion: 0.3,
    },
    supportsCaching: true,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 1024,
    taskQualityScores: scores(74, 80, 77, 70, 74, 62),
    available: true,
  },
];

// ============================================
// DEEPSEEK MODELS
// ============================================
// Source: DeepSeek API docs, Models & Pricing.
// Peak rates used (off-peak is half). Cache write = input price.
// DeepSeek lists no mid-tier model; only two models here. No batch pricing.

const deepseekModels: Model[] = [
  {
    id: 'deepseek-v4-pro',
    name: 'deepseek-v4-pro',
    displayName: 'DeepSeek V4 Pro',
    provider: 'deepseek',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 1.32,
      outputPerMillion: 3.96,
      cacheWritePerMillion: 1.32,
      cacheReadPerMillion: 0.044,
      batchInputPerMillion: 1.32,
      batchOutputPerMillion: 3.96,
    },
    supportsCaching: true,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 1024,
    taskQualityScores: scores(91, 90, 91, 91, 90, 88),
    available: true,
  },
  {
    id: 'deepseek-flash',
    name: 'deepseek-flash',
    displayName: 'DeepSeek Flash',
    provider: 'deepseek',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.3,
      outputPerMillion: 1.2,
      cacheWritePerMillion: 0.3,
      cacheReadPerMillion: 0.006,
      batchInputPerMillion: 0.3,
      batchOutputPerMillion: 1.2,
    },
    supportsCaching: true,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 1024,
    taskQualityScores: scores(82, 84, 83, 80, 81, 74),
    available: true,
  },
];

// ============================================
// GROQ MODELS
// ============================================
// Source: Groq docs, Models page. No cache or batch prices shown, so both are
// marked unsupported (no savings claimed). Llama and Mixtral models were removed
// because Groq now lists them as "Contact Sales" with no public price.
// Qwen3.8-27B is a PREVIEW model and can be discontinued at short notice.
// It is the priciest public Groq model but is tagged mid-tier on quality,
// so Groq has no frontier-tier model here.

const groqModels: Model[] = [
  {
    id: 'qwen/qwen3.8-27b',
    name: 'qwen/qwen3.8-27b',
    displayName: 'Qwen3.8-27B (preview)',
    provider: 'groq',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.8,
      outputPerMillion: 4.0,
      cacheWritePerMillion: 0.8,
      cacheReadPerMillion: 0.8,
      batchInputPerMillion: 0.8,
      batchOutputPerMillion: 4.0,
    },
    supportsCaching: false,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 0,
    taskQualityScores: scores(83, 84, 83, 82, 82, 76),
    available: true,
  },
  {
    id: 'openai/gpt-oss-120b',
    name: 'openai/gpt-oss-120b',
    displayName: 'GPT OSS 120B',
    provider: 'groq',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.33,
      outputPerMillion: 0.71,
      cacheWritePerMillion: 0.33,
      cacheReadPerMillion: 0.33,
      batchInputPerMillion: 0.33,
      batchOutputPerMillion: 0.71,
    },
    supportsCaching: false,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 0,
    taskQualityScores: scores(84, 85, 84, 82, 83, 78),
    available: true,
  },
  {
    id: 'openai/gpt-oss-20b',
    name: 'openai/gpt-oss-20b',
    displayName: 'GPT OSS 20B',
    provider: 'groq',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.17,
      outputPerMillion: 0.36,
      cacheWritePerMillion: 0.17,
      cacheReadPerMillion: 0.17,
      batchInputPerMillion: 0.17,
      batchOutputPerMillion: 0.36,
    },
    supportsCaching: false,
    supportsBatch: false,
    maxBatchSize: 0,
    cacheMinTokens: 0,
    taskQualityScores: scores(76, 80, 78, 72, 76, 64),
    available: true,
  },
];

// ============================================
// EXPORTS & HELPERS
// ============================================

export const ALL_MODELS: Model[] = [
  ...openaiModels,
  ...anthropicModels,
  ...googleModels,
  ...mistralModels,
  ...deepseekModels,
  ...groqModels,
];

export const MODELS_BY_PROVIDER: Record<LLMProvider, Model[]> = {
  openai: openaiModels,
  anthropic: anthropicModels,
  google: googleModels,
  mistral: mistralModels,
  deepseek: deepseekModels,
  groq: groqModels,
};

export const PROVIDERS: LLMProvider[] = [
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
];

// Helper functions
export function getModelById(id: string): Model | undefined {
  return ALL_MODELS.find(m => m.id === id);
}

export function getModelsByProvider(provider: LLMProvider): Model[] {
  return MODELS_BY_PROVIDER[provider] || [];
}

export function getModelsByQualityTier(tier: QualityTier): Model[] {
  return ALL_MODELS.filter(m => m.qualityTier === tier && m.available);
}

export function getEligibleModels(
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
  minQualityScore: number = 70
): Model[] {
  let qualityThreshold: number;
  switch (qualityRequirement) {
    case 'must_stay_frontier':
      qualityThreshold = 90;
      return ALL_MODELS.filter(m =>
        m.qualityTier === 'frontier' &&
        m.available &&
        (m.taskQualityScores[taskType] ?? 0) >= qualityThreshold
      );
    case 'good_enough':
      qualityThreshold = 80;
      return ALL_MODELS.filter(m =>
        m.available &&
        (m.taskQualityScores[taskType] ?? 0) >= qualityThreshold
      );
    case 'cheapest_that_works':
      qualityThreshold = minQualityScore;
      return ALL_MODELS.filter(m =>
        m.available &&
        (m.taskQualityScores[taskType] ?? 0) >= qualityThreshold
      );
    default:
      return [];
  }
}

// Quality score for a specific task
export function getModelTaskScore(model: Model, taskType: TaskType): number {
  return model.taskQualityScores[taskType] ?? 0;
}

// Check if model supports caching
export function modelSupportsCaching(modelId: string): boolean {
  const model = getModelById(modelId);
  return model?.supportsCaching ?? false;
}

// Check if model supports batch processing
export function modelSupportsBatch(modelId: string): boolean {
  const model = getModelById(modelId);
  return model?.supportsBatch ?? false;
}
