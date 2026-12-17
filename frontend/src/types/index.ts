// ============================================
// CostForge - Type Definitions
// ============================================

// Provider and Model Types
export type LLMProvider = 
  | 'openai' 
  | 'anthropic' 
  | 'google' 
  | 'mistral' 
  | 'deepseek' 
  | 'groq';

export type QualityTier = 'frontier' | 'mid-tier' | 'efficient';

export type TaskType = 
  | 'chat' 
  | 'classification' 
  | 'summarization' 
  | 'code_generation' 
  | 'rag_qa' 
  | 'agentic';

export type QualityRequirement = 
  | 'must_stay_frontier' 
  | 'good_enough' 
  | 'cheapest_that_works';

// Model Pricing Structure
export interface ModelPricing {
  inputPerMillion: number;
  outputPerMillion: number;
  cacheWritePerMillion?: number;
  cacheReadPerMillion?: number;
  batchInputPerMillion?: number;
  batchOutputPerMillion?: number;
}

// Model Definition
export interface Model {
  id: string;
  name: string;
  displayName: string;
  provider: LLMProvider;
  qualityTier: QualityTier;
  contextWindow: number;
  pricing: ModelPricing;
  supportsCaching: boolean;
  supportsBatch: boolean;
  maxBatchSize?: number;
  cacheMinTokens?: number;
  taskQualityScores: Partial<Record<TaskType, number>>;
  available: boolean;
  releaseDate?: string;
  deprecationDate?: string;
}

// Workload Line Item
export interface WorkloadLine {
  id: string;
  provider: LLMProvider;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
}

// Form State for Workload Input
export interface WorkloadFormData {
  provider: LLMProvider | '';
  modelId: string;
  monthlyRequests: number | '';
  avgInputTokens: number | '';
  avgOutputTokens: number | '';
  taskType: TaskType | '';
  qualityRequirement: QualityRequirement | '';
  repeatedPrefixPercent: number | '';
  batchEligiblePercent: number | '';
}

// AI Extraction Result
export interface ExtractedWorkload {
  provider: LLMProvider;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
  confidence: {
    provider: number;
    modelId: number;
    monthlyRequests: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    taskType: number;
    qualityRequirement: number;
    repeatedPrefixPercent: number;
    batchEligiblePercent: number;
  };
  inferred: {
    provider: boolean;
    modelId: boolean;
    monthlyRequests: boolean;
    avgInputTokens: boolean;
    avgOutputTokens: boolean;
    taskType: boolean;
    qualityRequirement: boolean;
    repeatedPrefixPercent: boolean;
    batchEligiblePercent: boolean;
  };
}

// AI Extraction Response
export interface AIExtractionResponse {
  success: boolean;
  workloads: ExtractedWorkload[];
  originalText: string;
  error?: string;
  processingTime?: number;
}

// Cost Calculation Results
export interface CostBreakdown {
  inputCost: number;
  outputCost: number;
  cacheWriteCost: number;
  cacheReadCost: number;
  batchInputCost: number;
  batchOutputCost: number;
}

export interface OptimizationStep {
  name: string;
  description: string;
  beforeCost: number;
  afterCost: number;
  savings: number;
  savingsPercent: number;
  applicable: boolean;
  reason?: string;
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  originalModel: Model;
  recommendedModel: Model;
  baselineCost: number;
  optimizedCost: number;
  totalSavings: number;
  savingsPercent: number;
  optimizationSteps: OptimizationStep[];
  topAlternatives: Array<{
    model: Model;
    monthlyCost: number;
    qualityTier: QualityTier;
    advantages: string[];
    tradeoffs: string[];
  }>;
  recommendation: string;
}

// Report Types
export interface Report {
  id: string;
  publicId: string;
  workloads: WorkloadLine[];
  results: WorkloadOptimizationResult[];
  totalBaselineCost: number;
  totalOptimizedCost: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  overallSavingsPercent: number;
  createdAt: string;
  leadId?: string;
}

// Lead Capture Types
export interface LeadFormData {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendingBand?: 'under_100' | '100_500' | '500_1000' | '1000_5000' | 'over_5000';
}

export interface Lead {
  id: string;
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendingBand?: string;
  createdAt: string;
  reportId?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Chart Data Types
export interface SavingsChartData {
  name: string;
  value: number;
  color: string;
}

export interface CostComparisonData {
  model: string;
  baseline: number;
  optimized: number;
}

// UI State Types
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

// Form Validation Schemas (for Zod)
export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: 'Chat / Conversation',
  classification: 'Classification / Extraction',
  summarization: 'Summarization',
  code_generation: 'Code Generation',
  rag_qa: 'RAG / Q&A',
  agentic: 'Agentic / Multi-step',
};

export const QUALITY_REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: 'Must stay frontier (best quality)',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
};

export const PROVIDER_LABELS: Record<LLMProvider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google Gemini',
  mistral: 'Mistral AI',
  deepseek: 'DeepSeek',
  groq: 'Groq (Open Models)',
};
