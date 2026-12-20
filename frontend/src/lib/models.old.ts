// ============================================
// CostForge - Model Data & Pricing
// ============================================
// IMPORTANT: All pricing data is sourced from official provider documentation.
// See PRICING_SOURCES.md for source URLs and verification dates.
// Prices are in USD per 1 million tokens.

import type { LLMProvider, Model, QualityTier, TaskType, QualityRequirement } from '../types';

// ============================================
// OPENAI MODELS
// ============================================
// Source: https://openai.com/api/pricing/
// Verified: December 2024

const openaiModels: Model[] = [
  {
    id: 'gpt-4o',
    name: 'gpt-4o',
    displayName: 'GPT-4o',
    provider: 'openai',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 2.50,
      outputPerMillion: 10.00,
      cacheWritePerMillion: 12.50,
      cacheReadPerMillion: 1.25,
      batchInputPerMillion: 1.25,
      batchOutputPerMillion: 5.00,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 95,
      classification: 92,
      summarization: 94,
      code_generation: 93,
      rag_qa: 94,
      agentic: 92,
    },
    available: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'gpt-4o-mini',
    displayName: 'GPT-4o Mini',
    provider: 'openai',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.15,
      outputPerMillion: 0.60,
      cacheWritePerMillion: 0.375,
      cacheReadPerMillion: 0.0375,
      batchInputPerMillion: 0.075,
      batchOutputPerMillion: 0.30,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 50000,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 85,
      classification: 88,
      summarization: 86,
      code_generation: 82,
      rag_qa: 85,
      agentic: 78,
    },
    available: true,
  },
  {
    id: 'gpt-4-turbo',
    name: 'gpt-4-turbo',
    displayName: 'GPT-4 Turbo',
    provider: 'openai',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 10.00,
      outputPerMillion: 30.00,
    },
    supportsCaching: false,
    supportsBatch: true,
    maxBatchSize: 50000,
    taskQualityScores: {
      chat: 93,
      classification: 90,
      summarization: 92,
      code_generation: 91,
      rag_qa: 92,
      agentic: 90,
    },
    available: true,
  },
  {
    id: 'o1',
    name: 'o1',
    displayName: 'o1',
    provider: 'openai',
    qualityTier: 'frontier',
    contextWindow: 200000,
    pricing: {
      inputPerMillion: 15.00,
      outputPerMillion: 60.00,
      cacheWritePerMillion: 7.50,
      cacheReadPerMillion: 7.50,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 96,
      classification: 94,
      summarization: 95,
      code_generation: 96,
      rag_qa: 95,
      agentic: 95,
    },
    available: true,
  },
  {
    id: 'o1-mini',
    name: 'o1-mini',
    displayName: 'o1 Mini',
    provider: 'openai',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 1.50,
      outputPerMillion: 6.00,
      cacheWritePerMillion: 0.75,
      cacheReadPerMillion: 0.75,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 88,
      classification: 85,
      summarization: 86,
      code_generation: 90,
      rag_qa: 84,
      agentic: 82,
    },
    available: true,
  },
];

// ============================================
// ANTHROPIC MODELS
// ============================================
// Source: https://www.anthropic.com/pricing
// Verified: December 2024

const anthropicModels: Model[] = [
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'claude-3-5-sonnet-20241022',
    displayName: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    qualityTier: 'frontier',
    contextWindow: 200000,
    pricing: {
      inputPerMillion: 3.00,
      outputPerMillion: 15.00,
      cacheWritePerMillion: 3.75,
      cacheReadPerMillion: 0.30,
      batchInputPerMillion: 1.50,
      batchOutputPerMillion: 7.50,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 100000,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 96,
      classification: 95,
      summarization: 95,
      code_generation: 95,
      rag_qa: 94,
      agentic: 94,
    },
    available: true,
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'claude-3-5-haiku-20241022',
    displayName: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    qualityTier: 'efficient',
    contextWindow: 200000,
    pricing: {
      inputPerMillion: 0.80,
      outputPerMillion: 4.00,
      cacheWritePerMillion: 1.00,
      cacheReadPerMillion: 0.08,
      batchInputPerMillion: 0.40,
      batchOutputPerMillion: 2.00,
    },
    supportsCaching: true,
    supportsBatch: true,
    maxBatchSize: 100000,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 86,
      classification: 88,
      summarization: 85,
      code_generation: 84,
      rag_qa: 85,
      agentic: 80,
    },
    available: true,
  },
  {
    id: 'claude-3-opus-20240229',
    name: 'claude-3-opus-20240229',
    displayName: 'Claude 3 Opus',
    provider: 'anthropic',
    qualityTier: 'frontier',
    contextWindow: 200000,
    pricing: {
      inputPerMillion: 15.00,
      outputPerMillion: 75.00,
      cacheWritePerMillion: 18.75,
      cacheReadPerMillion: 1.50,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 1024,
    taskQualityScores: {
      chat: 95,
      classification: 93,
      summarization: 96,
      code_generation: 92,
      rag_qa: 95,
      agentic: 95,
    },
    available: true,
  },
];

// ============================================
// GOOGLE GEMINI MODELS
// ============================================
// Source: https://ai.google.dev/pricing
// Verified: December 2024

const googleModels: Model[] = [
  {
    id: 'gemini-1.5-pro',
    name: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    provider: 'google',
    qualityTier: 'frontier',
    contextWindow: 2000000,
    pricing: {
      inputPerMillion: 1.25,
      outputPerMillion: 5.00,
      cacheWritePerMillion: 2.50,
      cacheReadPerMillion: 0.3125,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 4096,
    taskQualityScores: {
      chat: 93,
      classification: 91,
      summarization: 93,
      code_generation: 90,
      rag_qa: 95,
      agentic: 88,
    },
    available: true,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    provider: 'google',
    qualityTier: 'mid-tier',
    contextWindow: 1000000,
    pricing: {
      inputPerMillion: 0.075,
      outputPerMillion: 0.30,
      cacheWritePerMillion: 0.1875,
      cacheReadPerMillion: 0.01875,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 4096,
    taskQualityScores: {
      chat: 85,
      classification: 86,
      summarization: 84,
      code_generation: 82,
      rag_qa: 88,
      agentic: 78,
    },
    available: true,
  },
  {
    id: 'gemini-2.0-flash',
    name: 'gemini-2.0-flash',
    displayName: 'Gemini 2.0 Flash',
    provider: 'google',
    qualityTier: 'mid-tier',
    contextWindow: 1048576,
    pricing: {
      inputPerMillion: 0.10,
      outputPerMillion: 0.40,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 88,
      classification: 87,
      summarization: 86,
      code_generation: 85,
      rag_qa: 89,
      agentic: 82,
    },
    available: true,
  },
];

// ============================================
// MISTRAL MODELS
// ============================================
// Source: https://mistral.ai/pricing
// Verified: December 2024

const mistralModels: Model[] = [
  {
    id: 'mistral-large-2411',
    name: 'mistral-large-2411',
    displayName: 'Mistral Large 2',
    provider: 'mistral',
    qualityTier: 'frontier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 2.00,
      outputPerMillion: 6.00,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 92,
      classification: 90,
      summarization: 91,
      code_generation: 91,
      rag_qa: 90,
      agentic: 89,
    },
    available: true,
  },
  {
    id: 'mistral-small-2409',
    name: 'mistral-small-2409',
    displayName: 'Mistral Small',
    provider: 'mistral',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.20,
      outputPerMillion: 0.60,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 82,
      classification: 84,
      summarization: 81,
      code_generation: 79,
      rag_qa: 82,
      agentic: 75,
    },
    available: true,
  },
  {
    id: 'codestral-2405',
    name: 'codestral-2405',
    displayName: 'Codestral',
    provider: 'mistral',
    qualityTier: 'mid-tier',
    contextWindow: 32000,
    pricing: {
      inputPerMillion: 0.30,
      outputPerMillion: 0.90,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 75,
      classification: 78,
      summarization: 74,
      code_generation: 92,
      rag_qa: 72,
      agentic: 68,
    },
    available: true,
  },
];

// ============================================
// DEEPSEEK MODELS
// ============================================
// Source: https://platform.deepseek.com/api-docs/pricing/
// Verified: December 2024

const deepseekModels: Model[] = [
  {
    id: 'deepseek-chat',
    name: 'deepseek-chat',
    displayName: 'DeepSeek Chat',
    provider: 'deepseek',
    qualityTier: 'mid-tier',
    contextWindow: 64000,
    pricing: {
      inputPerMillion: 0.14,
      outputPerMillion: 0.28,
      cacheWritePerMillion: 0.14,
      cacheReadPerMillion: 0.014,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 64,
    taskQualityScores: {
      chat: 88,
      classification: 86,
      summarization: 85,
      code_generation: 87,
      rag_qa: 84,
      agentic: 80,
    },
    available: true,
  },
  {
    id: 'deepseek-reasoner',
    name: 'deepseek-reasoner',
    displayName: 'DeepSeek Reasoner',
    provider: 'deepseek',
    qualityTier: 'frontier',
    contextWindow: 64000,
    pricing: {
      inputPerMillion: 0.55,
      outputPerMillion: 2.19,
      cacheWritePerMillion: 0.55,
      cacheReadPerMillion: 0.14,
    },
    supportsCaching: true,
    supportsBatch: false,
    cacheMinTokens: 64,
    taskQualityScores: {
      chat: 91,
      classification: 89,
      summarization: 90,
      code_generation: 94,
      rag_qa: 88,
      agentic: 85,
    },
    available: true,
  },
];

// ============================================
// GROQ MODELS (Hosted Open-Weight)
// ============================================
// Source: https://wow.groq.com/pricing/
// Verified: December 2024

const groqModels: Model[] = [
  {
    id: 'llama-3.3-70b-versatile',
    name: 'llama-3.3-70b-versatile',
    displayName: 'Llama 3.3 70B',
    provider: 'groq',
    qualityTier: 'mid-tier',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.59,
      outputPerMillion: 0.79,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 86,
      classification: 85,
      summarization: 84,
      code_generation: 86,
      rag_qa: 85,
      agentic: 78,
    },
    available: true,
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'llama-3.1-8b-instant',
    displayName: 'Llama 3.1 8B',
    provider: 'groq',
    qualityTier: 'efficient',
    contextWindow: 128000,
    pricing: {
      inputPerMillion: 0.05,
      outputPerMillion: 0.08,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 75,
      classification: 78,
      summarization: 73,
      code_generation: 74,
      rag_qa: 74,
      agentic: 65,
    },
    available: true,
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'mixtral-8x7b-32768',
    displayName: 'Mixtral 8x7B',
    provider: 'groq',
    qualityTier: 'mid-tier',
    contextWindow: 32768,
    pricing: {
      inputPerMillion: 0.24,
      outputPerMillion: 0.24,
    },
    supportsCaching: false,
    supportsBatch: false,
    taskQualityScores: {
      chat: 80,
      classification: 82,
      summarization: 79,
      code_generation: 81,
      rag_qa: 78,
      agentic: 72,
    },
    available: true,
  },
];

// ============================================
// AGGREGATE MODEL DATA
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
