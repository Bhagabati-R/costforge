// ============================================
// CostForge - Cost Calculation Engine
// ============================================
// This is a deterministic, testable calculation engine.
// It does NOT depend on React or any LLM.
// All calculations are based on published pricing data.

import type { 
  Model, 
  WorkloadLine, 
  WorkloadOptimizationResult, 
  OptimizationStep,
  CostBreakdown
} from '../types';
import { 
  getModelById, 
  getEligibleModels, 
  getModelTaskScore 
} from './models';

// ============================================
// CONSTANTS
// ============================================

const TOKENS_PER_MILLION = 1_000_000;
const METERLINE_DISCOUNT_PERCENT = 0.20;
const ROUTING_EASY_REQUEST_PERCENT = 0.30;
const DEFAULT_CACHE_HIT_RATE = 0.90;
const MIN_VIABLE_QUALITY_SCORE = 70;

// ============================================
// CORE CALCULATION FUNCTIONS
// ============================================

export function calculateMonthlyCost(
  model: Model,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const totalInputTokens = monthlyRequests * avgInputTokens;
  const totalOutputTokens = monthlyRequests * avgOutputTokens;
  const inputCost = (totalInputTokens / TOKENS_PER_MILLION) * model.pricing.inputPerMillion;
  const outputCost = (totalOutputTokens / TOKENS_PER_MILLION) * model.pricing.outputPerMillion;
  return inputCost + outputCost;
}

export function calculateCostBreakdown(
  model: Model,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixPercent: number = 0,
  batchEligiblePercent: number = 0
): CostBreakdown {
  const totalInputTokens = monthlyRequests * avgInputTokens;
  const totalOutputTokens = monthlyRequests * avgOutputTokens;

  const inputCost = (totalInputTokens / TOKENS_PER_MILLION) * model.pricing.inputPerMillion;
  const outputCost = (totalOutputTokens / TOKENS_PER_MILLION) * model.pricing.outputPerMillion;

  let cacheWriteCost = 0;
  let cacheReadCost = 0;
  
  if (model.supportsCaching && repeatedPrefixPercent > 0 && model.pricing.cacheWritePerMillion && model.pricing.cacheReadPerMillion) {
    const cacheMinTokens = model.cacheMinTokens ?? 1024;
    if (avgInputTokens >= cacheMinTokens) {
      const uniqueCacheWrites = Math.ceil(monthlyRequests / 100);
      const cacheWriteTokens = uniqueCacheWrites * avgInputTokens * (repeatedPrefixPercent / 100);
      cacheWriteCost = (cacheWriteTokens / TOKENS_PER_MILLION) * model.pricing.cacheWritePerMillion;
      const cacheEligibleTokens = totalInputTokens * (repeatedPrefixPercent / 100);
      const cacheReadTokens = cacheEligibleTokens * DEFAULT_CACHE_HIT_RATE;
      cacheReadCost = (cacheReadTokens / TOKENS_PER_MILLION) * model.pricing.cacheReadPerMillion;
    }
  }

  let batchInputCost = 0;
  let batchOutputCost = 0;
  
  if (model.supportsBatch && batchEligiblePercent > 0 && model.pricing.batchInputPerMillion && model.pricing.batchOutputPerMillion) {
    const batchInputTokens = totalInputTokens * (batchEligiblePercent / 100);
    const batchOutputTokens = totalOutputTokens * (batchEligiblePercent / 100);
    batchInputCost = (batchInputTokens / TOKENS_PER_MILLION) * model.pricing.batchInputPerMillion;
    batchOutputCost = (batchOutputTokens / TOKENS_PER_MILLION) * model.pricing.batchOutputPerMillion;
  }

  return { inputCost, outputCost, cacheWriteCost, cacheReadCost, batchInputCost, batchOutputCost };
}

export function calculateBaselineCost(workload: WorkloadLine): number {
  const model = getModelById(workload.modelId);
  if (!model) throw new Error(`Model not found: ${workload.modelId}`);
  return calculateMonthlyCost(model, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens);
}


// ============================================
// OPTIMIZATION FUNCTIONS
// ============================================

export function findBestAlternativeModel(workload: WorkloadLine): { model: Model; reason: string } | null {
  const currentModel = getModelById(workload.modelId);
  if (!currentModel) return null;

  const eligibleModels = getEligibleModels(workload.taskType, workload.qualityRequirement, MIN_VIABLE_QUALITY_SCORE);
  const alternatives = eligibleModels.filter(m => m.id !== workload.modelId);

  const alternativesWithCost = alternatives.map(model => ({
    model,
    cost: calculateMonthlyCost(model, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens),
    qualityScore: getModelTaskScore(model, workload.taskType),
  }));

  alternativesWithCost.sort((a, b) => {
    if (a.cost !== b.cost) return a.cost - b.cost;
    return b.qualityScore - a.qualityScore;
  });

  const currentCost = calculateBaselineCost(workload);
  const cheaperAlternative = alternativesWithCost.find(a => a.cost < currentCost);

  if (cheaperAlternative) {
    const savingsPercent = ((currentCost - cheaperAlternative.cost) / currentCost * 100).toFixed(1);
    return {
      model: cheaperAlternative.model,
      reason: `${cheaperAlternative.model.displayName} costs ${savingsPercent}% less while meeting quality requirements.`,
    };
  }
  return null;
}

export function calculateCachingSavings(
  model: Model,
  monthlyRequests: number,
  avgInputTokens: number,
  _avgOutputTokens: number,
  repeatedPrefixPercent: number
): OptimizationStep {
  if (!model.supportsCaching || repeatedPrefixPercent <= 0) {
    return {
      name: 'Prompt Caching',
      description: 'Cache repeated prompt prefixes',
      beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0,
      applicable: false,
      reason: repeatedPrefixPercent <= 0 ? 'No repeated prefix specified' : 'Model does not support caching',
    };
  }

  if (!model.pricing.cacheWritePerMillion || !model.pricing.cacheReadPerMillion) {
    return { name: 'Prompt Caching', description: 'Cache repeated prompts', beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0, applicable: false, reason: 'Pricing not available' };
  }

  const cacheMinTokens = model.cacheMinTokens ?? 1024;
  if (avgInputTokens < cacheMinTokens) {
    return { name: 'Prompt Caching', description: 'Cache repeated prompts', beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0, applicable: false, reason: `Below min threshold (${cacheMinTokens} tokens)` };
  }

  const totalInputTokens = monthlyRequests * avgInputTokens;
  const baselineInputCost = (totalInputTokens / TOKENS_PER_MILLION) * model.pricing.inputPerMillion;

  const uniqueCacheWrites = Math.ceil(monthlyRequests / 100);
  const cacheWriteTokens = uniqueCacheWrites * avgInputTokens * (repeatedPrefixPercent / 100);
  const cacheWriteCost = (cacheWriteTokens / TOKENS_PER_MILLION) * model.pricing.cacheWritePerMillion;
  
  const cacheEligibleTokens = totalInputTokens * (repeatedPrefixPercent / 100);
  const cacheReadTokens = cacheEligibleTokens * DEFAULT_CACHE_HIT_RATE;
  const cacheReadCost = (cacheReadTokens / TOKENS_PER_MILLION) * model.pricing.cacheReadPerMillion;
  
  const nonCachedTokens = totalInputTokens - cacheEligibleTokens;
  const nonCachedCost = (nonCachedTokens / TOKENS_PER_MILLION) * model.pricing.inputPerMillion;

  const beforeCost = baselineInputCost;
  const afterCost = nonCachedCost + cacheReadCost + cacheWriteCost;
  const savings = Math.max(0, beforeCost - afterCost);

  return {
    name: 'Prompt Caching',
    description: `Cache ${repeatedPrefixPercent}% repeated tokens`,
    beforeCost, afterCost, savings, savingsPercent: (savings / beforeCost) * 100,
    applicable: true,
    reason: `${repeatedPrefixPercent}% prefix with ${Math.round(DEFAULT_CACHE_HIT_RATE * 100)}% hit rate`,
  };
}


export function calculateBatchSavings(
  model: Model,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  batchEligiblePercent: number
): OptimizationStep {
  if (!model.supportsBatch || batchEligiblePercent <= 0) {
    return {
      name: 'Batch Processing',
      description: 'Process non-urgent requests in batches',
      beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0,
      applicable: false,
      reason: batchEligiblePercent <= 0 ? 'No batch-eligible requests' : 'Model does not support batch',
    };
  }

  if (!model.pricing.batchInputPerMillion || !model.pricing.batchOutputPerMillion) {
    return { name: 'Batch Processing', description: 'Batch processing', beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0, applicable: false, reason: 'Batch pricing not available' };
  }

  const batchRequests = monthlyRequests * (batchEligiblePercent / 100);
  
  const baselineInputCost = (batchRequests * avgInputTokens / TOKENS_PER_MILLION) * model.pricing.inputPerMillion;
  const baselineOutputCost = (batchRequests * avgOutputTokens / TOKENS_PER_MILLION) * model.pricing.outputPerMillion;
  const beforeCost = baselineInputCost + baselineOutputCost;

  const batchInputCost = (batchRequests * avgInputTokens / TOKENS_PER_MILLION) * model.pricing.batchInputPerMillion;
  const batchOutputCost = (batchRequests * avgOutputTokens / TOKENS_PER_MILLION) * model.pricing.batchOutputPerMillion;
  const afterCost = batchInputCost + batchOutputCost;
  const savings = Math.max(0, beforeCost - afterCost);

  return {
    name: 'Batch Processing',
    description: `${batchEligiblePercent}% at batch rates`,
    beforeCost, afterCost, savings, savingsPercent: (savings / beforeCost) * 100,
    applicable: true,
    reason: `${batchEligiblePercent}% eligible for 24-hour batch`,
  };
}

export function calculateRoutingSavings(
  model: Model,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  taskType: string
): OptimizationStep {
  const routingEffectiveTasks = ['classification', 'summarization', 'chat'];
  
  if (!routingEffectiveTasks.includes(taskType)) {
    return {
      name: 'Intelligent Routing',
      description: 'Route simple requests to smaller models',
      beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0,
      applicable: false,
      reason: `Less effective for ${taskType.replace('_', ' ')} tasks`,
    };
  }

  const baselineCost = calculateMonthlyCost(model, monthlyRequests, avgInputTokens, avgOutputTokens);
  
  const smallerModels = getEligibleModels(taskType as any, 'cheapest_that_works', MIN_VIABLE_QUALITY_SCORE)
    .filter(m => m.qualityTier === 'efficient' || (m.qualityTier === 'mid-tier' && m.pricing.inputPerMillion < model.pricing.inputPerMillion));

  if (smallerModels.length === 0) {
    return { name: 'Intelligent Routing', description: 'Route to smaller models', beforeCost: 0, afterCost: 0, savings: 0, savingsPercent: 0, applicable: false, reason: 'No suitable smaller model' };
  }

  const routingModel = smallerModels[0];
  const routedRequests = monthlyRequests * ROUTING_EASY_REQUEST_PERCENT;
  const remainingRequests = monthlyRequests - routedRequests;
  
  const routedCost = calculateMonthlyCost(routingModel, routedRequests, avgInputTokens, avgOutputTokens);
  const remainingCost = calculateMonthlyCost(model, remainingRequests, avgInputTokens, avgOutputTokens);
  const afterCost = routedCost + remainingCost;
  const savings = Math.max(0, baselineCost - afterCost);

  return {
    name: 'Intelligent Routing',
    description: `${Math.round(ROUTING_EASY_REQUEST_PERCENT * 100)}% to ${routingModel.displayName}`,
    beforeCost: baselineCost, afterCost, savings, savingsPercent: (savings / baselineCost) * 100,
    applicable: true,
    reason: `${Math.round(ROUTING_EASY_REQUEST_PERCENT * 100)}% simple requests routed`,
  };
}

export function calculateMeterlineSavings(currentCost: number): OptimizationStep {
  const savings = currentCost * METERLINE_DISCOUNT_PERCENT;
  return {
    name: 'Meterline Committed Capacity',
    description: `${Math.round(METERLINE_DISCOUNT_PERCENT * 100)}% discount`,
    beforeCost: currentCost,
    afterCost: currentCost - savings,
    savings,
    savingsPercent: METERLINE_DISCOUNT_PERCENT * 100,
    applicable: true,
    reason: '20% discount (assignment assumption)',
  };
}


// ============================================
// FULL OPTIMIZATION PIPELINE
// ============================================

export function optimizeWorkload(workload: WorkloadLine): WorkloadOptimizationResult {
  const originalModel = getModelById(workload.modelId);
  if (!originalModel) throw new Error(`Model not found: ${workload.modelId}`);

  const optimizationSteps: OptimizationStep[] = [];
  const baselineCost = calculateBaselineCost(workload);
  let currentCost = baselineCost;

  // Step 1: Model substitution
  const bestAlternative = findBestAlternativeModel(workload);
  let recommendedModel = originalModel;
  
  if (bestAlternative) {
    const alternativeCost = calculateMonthlyCost(bestAlternative.model, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens);
    optimizationSteps.push({
      name: 'Model Substitution',
      description: `Switch to ${bestAlternative.model.displayName}`,
      beforeCost: currentCost,
      afterCost: alternativeCost,
      savings: currentCost - alternativeCost,
      savingsPercent: ((currentCost - alternativeCost) / currentCost) * 100,
      applicable: true,
      reason: bestAlternative.reason,
    });
    recommendedModel = bestAlternative.model;
    currentCost = alternativeCost;
  } else {
    optimizationSteps.push({
      name: 'Model Substitution', description: 'Evaluate alternatives',
      beforeCost: currentCost, afterCost: currentCost, savings: 0, savingsPercent: 0,
      applicable: false, reason: 'No cheaper model meets requirements',
    });
  }

  // Step 2: Prompt caching
  const cachingStep = calculateCachingSavings(recommendedModel, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens, workload.repeatedPrefixPercent);
  if (cachingStep.applicable && cachingStep.beforeCost > 0) {
    const cacheSavingsRatio = cachingStep.savings / cachingStep.beforeCost;
    const adjustedCacheSavings = currentCost * cacheSavingsRatio * (workload.repeatedPrefixPercent / 100);
    const afterCacheCost = currentCost - adjustedCacheSavings;
    optimizationSteps.push({ ...cachingStep, beforeCost: currentCost, afterCost: afterCacheCost, savings: adjustedCacheSavings, savingsPercent: (adjustedCacheSavings / currentCost) * 100 });
    currentCost = afterCacheCost;
  } else {
    optimizationSteps.push(cachingStep);
  }

  // Step 3: Batch processing
  const batchStep = calculateBatchSavings(recommendedModel, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens, workload.batchEligiblePercent);
  if (batchStep.applicable && batchStep.beforeCost > 0) {
    const nonCachedRatio = 1 - (workload.repeatedPrefixPercent / 100);
    const batchRatio = nonCachedRatio * (workload.batchEligiblePercent / 100);
    const batchSavingsRatio = batchStep.savings / batchStep.beforeCost;
    const adjustedBatchSavings = currentCost * batchSavingsRatio * batchRatio;
    const afterBatchCost = currentCost - adjustedBatchSavings;
    optimizationSteps.push({ ...batchStep, beforeCost: currentCost, afterCost: afterBatchCost, savings: adjustedBatchSavings, savingsPercent: (adjustedBatchSavings / currentCost) * 100 });
    currentCost = afterBatchCost;
  } else {
    optimizationSteps.push(batchStep);
  }

  // Step 4: Intelligent routing
  const routingStep = calculateRoutingSavings(recommendedModel, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens, workload.taskType);
  if (routingStep.applicable) {
    const nonBatchRatio = 1 - (workload.batchEligiblePercent / 100);
    const routingRatio = ROUTING_EASY_REQUEST_PERCENT * nonBatchRatio;
    const routingSavingsRatio = routingStep.savings / routingStep.beforeCost;
    const adjustedRoutingSavings = currentCost * routingSavingsRatio * routingRatio;
    const afterRoutingCost = currentCost - adjustedRoutingSavings;
    optimizationSteps.push({ ...routingStep, beforeCost: currentCost, afterCost: afterRoutingCost, savings: adjustedRoutingSavings, savingsPercent: (adjustedRoutingSavings / currentCost) * 100 });
    currentCost = afterRoutingCost;
  } else {
    optimizationSteps.push(routingStep);
  }

  // Step 5: Meterline discount
  const meterlineStep = calculateMeterlineSavings(currentCost);
  optimizationSteps.push(meterlineStep);
  currentCost = meterlineStep.afterCost;

  // Build top alternatives
  const topAlternatives = buildTopAlternatives(workload, recommendedModel);

  return {
    workloadId: workload.id,
    originalModel,
    recommendedModel,
    baselineCost,
    optimizedCost: currentCost,
    totalSavings: baselineCost - currentCost,
    savingsPercent: ((baselineCost - currentCost) / baselineCost) * 100,
    optimizationSteps,
    topAlternatives,
    recommendation: bestAlternative?.reason || 'Current model selection is already optimal for your requirements.',
  };
}

function buildTopAlternatives(workload: WorkloadLine, recommendedModel: Model): WorkloadOptimizationResult['topAlternatives'] {
  const eligible = getEligibleModels(workload.taskType, workload.qualityRequirement, MIN_VIABLE_QUALITY_SCORE);
  const withCost = eligible.map(model => ({
    model,
    monthlyCost: calculateMonthlyCost(model, workload.monthlyRequests, workload.avgInputTokens, workload.avgOutputTokens),
  })).sort((a, b) => a.monthlyCost - b.monthlyCost).slice(0, 3);

  return withCost.map(({ model, monthlyCost }) => ({
    model,
    monthlyCost,
    qualityTier: model.qualityTier,
    advantages: getModelAdvantages(model, recommendedModel),
    tradeoffs: getModelTradeoffs(model, recommendedModel),
  }));
}

function getModelAdvantages(model: Model, comparedTo: Model): string[] {
  const advantages: string[] = [];
  if (model.pricing.inputPerMillion < comparedTo.pricing.inputPerMillion) {
    advantages.push(`${((1 - model.pricing.inputPerMillion / comparedTo.pricing.inputPerMillion) * 100).toFixed(0)}% cheaper input`);
  }
  if (model.supportsCaching) advantages.push('Supports prompt caching');
  if (model.supportsBatch) advantages.push('Supports batch processing');
  if (model.contextWindow > comparedTo.contextWindow) advantages.push('Larger context window');
  return advantages;
}

function getModelTradeoffs(model: Model, comparedTo: Model): string[] {
  const tradeoffs: string[] = [];
  if (model.qualityTier === 'efficient') tradeoffs.push('Lower quality tier');
  if (model.qualityTier === 'mid-tier' && comparedTo.qualityTier === 'frontier') tradeoffs.push('Mid-tier vs frontier');
  if (!model.supportsCaching && comparedTo.supportsCaching) tradeoffs.push('No caching support');
  if (!model.supportsBatch && comparedTo.supportsBatch) tradeoffs.push('No batch support');
  return tradeoffs;
}

// Calculate total report
export function calculateReport(workloads: WorkloadLine[]): { results: WorkloadOptimizationResult[]; totals: { baseline: number; optimized: number; monthlySavings: number; annualSavings: number; savingsPercent: number } } {
  const results = workloads.map(optimizeWorkload);
  
  const baseline = results.reduce((sum, r) => sum + r.baselineCost, 0);
  const optimized = results.reduce((sum, r) => sum + r.optimizedCost, 0);
  const monthlySavings = baseline - optimized;
  
  return {
    results,
    totals: {
      baseline,
      optimized,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      savingsPercent: baseline > 0 ? (monthlySavings / baseline) * 100 : 0,
    },
  };
}
