// Backend cost engine types
// This is a simplified version - full implementation shares with frontend via API

export interface WorkloadLine {
  id: string;
  provider: string;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  qualityRequirement: string;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  baselineCost: number;
  optimizedCost: number;
  totalSavings: number;
  savingsPercent: number;
}
