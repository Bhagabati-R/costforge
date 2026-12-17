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
    it('should calculate correct cost for GPT-4o', () => {
      const model = getModelById('gpt-4o')!;
      const cost = calculateMonthlyCost(model, 10000, 1000, 500);
      
      // Input: 10,000 * 1,000 = 10M tokens * $2.50/1M = $25
      // Output: 10,000 * 500 = 5M tokens * $10.00/1M = $50
      // Total: $75
      expect(cost).toBeCloseTo(75, 1);
    });

    it('should calculate correct cost for Claude 3.5 Sonnet', () => {
      const model = getModelById('claude-3-5-sonnet-20241022')!;
      const cost = calculateMonthlyCost(model, 10000, 1000, 500);
      
      // Input: 10M * $3.00/1M = $30
      // Output: 5M * $15.00/1M = $75
      // Total: $105
      expect(cost).toBeCloseTo(105, 1);
    });

    it('should return 0 for zero requests', () => {
      const model = getModelById('gpt-4o')!;
      const cost = calculateMonthlyCost(model, 0, 1000, 500);
      expect(cost).toBe(0);
    });
  });

  describe('optimizeWorkload', () => {
    const baseWorkload: WorkloadLine = {
      id: 'test-1',
      provider: 'openai',
      modelId: 'gpt-4o',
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

    it('should calculate caching savings when repeated prefix exists', () => {
      const workloadWithCaching: WorkloadLine = {
        ...baseWorkload,
        repeatedPrefixPercent: 30,
      };
      
      const result = optimizeWorkload(workloadWithCaching);
      const cachingStep = result.optimizationSteps.find(s => s.name === 'Prompt Caching');
      
      expect(cachingStep?.applicable).toBe(true);
    });

    it('should calculate batch savings when batch eligible', () => {
      const workloadWithBatch: WorkloadLine = {
        ...baseWorkload,
        batchEligiblePercent: 50,
      };
      
      const result = optimizeWorkload(workloadWithBatch);
      const batchStep = result.optimizationSteps.find(s => s.name === 'Batch Processing');
      
      expect(batchStep?.applicable).toBe(true);
    });
  });

  describe('calculateReport', () => {
    it('should calculate totals for multiple workloads', () => {
      const workloads: WorkloadLine[] = [
        {
          id: 'w1',
          provider: 'openai',
          modelId: 'gpt-4o',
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
          modelId: 'claude-3-5-sonnet-20241022',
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
