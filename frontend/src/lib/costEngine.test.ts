import { describe, it, expect } from 'vitest';
import { 
  calculateMonthlyCost, 
  optimizeWorkload,
  calculateReport 
} from './costEngine';
import { getModelById } from './models';
import type { WorkloadLine } from '../types';

describe('Cost Engine', () => {
  describe('calculateMonthlyCost', () => {
    it('should calculate correct cost for GPT-6.2 Sol', () => {
      const model = getModelById('gpt-6.2-sol')!;
      const cost = calculateMonthlyCost(model, 10000, 1000, 500);
      
      // Input: 10,000 * 1,000 = 10M tokens * $2.00/1M = $20
      // Output: 10,000 * 500 = 5M tokens * $10.00/1M = $50
      // Total: $70
      expect(cost).toBeCloseTo(70, 1);
    });

    it('should calculate correct cost for Claude Fable 5.2', () => {
      const model = getModelById('claude-fable-5-2')!;
      const cost = calculateMonthlyCost(model, 10000, 1000, 500);
      
      // Input: 10M * $8.00/1M = $80
      // Output: 5M * $40.00/1M = $200
      // Total: $280
      expect(cost).toBeCloseTo(280, 1);
    });

    it('should return 0 for zero requests', () => {
      const model = getModelById('gpt-6.2-sol')!;
      const cost = calculateMonthlyCost(model, 0, 1000, 500);
      expect(cost).toBe(0);
    });
  });

  describe('optimizeWorkload', () => {
    const baseWorkload: WorkloadLine = {
      id: 'test-1',
      provider: 'openai',
      modelId: 'gpt-6.2-sol',
      monthlyRequests: 10000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixPercent: 0,
      batchEligiblePercent: 0,
    };

    it('should return optimization result with savings', () => {
      const result = optimizeWorkload(baseWorkload);
      
      expect(result.workloadId).toBe('test-1');
      expect(result.baselineCost).toBeGreaterThan(0);
      expect(result.optimizedCost).toBeGreaterThan(0);
      expect(result.totalSavings).toBeGreaterThanOrEqual(0);
      expect(result.optimizationSteps).toHaveLength(5);
    });

    it('should recommend model substitution for good_enough quality', () => {
      const result = optimizeWorkload(baseWorkload);
      
      const modelSubStep = result.optimizationSteps.find(s => s.name === 'Model Substitution');
      expect(modelSubStep).toBeDefined();
    });
  });

  describe('calculateReport', () => {
    it('should calculate totals for multiple workloads', () => {
      const workloads: WorkloadLine[] = [
        {
          id: 'w1',
          provider: 'openai',
          modelId: 'gpt-6.2-sol',
          monthlyRequests: 10000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPercent: 0,
          batchEligiblePercent: 0,
        },
        {
          id: 'w2',
          provider: 'anthropic',
          modelId: 'claude-fable-5-2',
          monthlyRequests: 5000,
          avgInputTokens: 1000,
          avgOutputTokens: 500,
          taskType: 'classification',
          qualityRequirement: 'good_enough',
          repeatedPrefixPercent: 0,
          batchEligiblePercent: 0,
        },
      ];

      const { results, totals } = calculateReport(workloads);
      
      expect(results).toHaveLength(2);
      expect(totals.baseline).toBeGreaterThan(0);
      expect(totals.optimized).toBeGreaterThanOrEqual(0);
      expect(totals.monthlySavings).toBeGreaterThanOrEqual(0);
      expect(totals.annualSavings).toBe(totals.monthlySavings * 12);
    });
  });
});
