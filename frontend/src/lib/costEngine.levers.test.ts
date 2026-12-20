import { describe, it, expect } from 'vitest';
import {
  calculateBatchSavings,
  calculateCachingSavings,
  calculateMeterlineSavings,
  optimizeWorkload,
} from './costEngine';
import { getModelById } from './models';
import type { WorkloadLine } from '../types';

const workload: WorkloadLine = {
  id: 'levers-1',
  provider: 'openai',
  modelId: 'gpt-6.2-sol',
  monthlyRequests: 10000,
  avgInputTokens: 3000,
  avgOutputTokens: 200,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixPercent: 40,
  batchEligiblePercent: 30,
};

describe('Cost engine levers', () => {
  it('batch savings equal the list-vs-batch price gap on the eligible share', () => {
    const model = getModelById('gpt-6.2-sol')!;
    // 5,000 requests * (500 in * ($2.00-$1.00) + 200 out * ($10-$5)) / 1M = $7.5
    const step = calculateBatchSavings(model, 10000, 500, 200, 50);
    expect(step.applicable).toBe(true);
    expect(step.savings).toBeCloseTo(7.5, 3);
  });

  it('caching savings are positive, below the input cost, and need a long enough prefix', () => {
    const model = getModelById('gpt-6.2-sol')!;
    const step = calculateCachingSavings(model, 10000, 2000, 200, 50);
    expect(step.applicable).toBe(true);
    expect(step.savings).toBeGreaterThan(0);
    expect(step.savings).toBeLessThan(step.beforeCost);
    expect(calculateCachingSavings(model, 10000, 500, 200, 50).applicable).toBe(false);
  });

  it('does not double-count: each lever starts from the previous lever cost', () => {
    const result = optimizeWorkload(workload);
    let running = result.baselineCost;
    let sumOfSavings = 0;
    for (const step of result.optimizationSteps) {
      if (step.applicable && step.savings > 0) {
        expect(step.beforeCost).toBeCloseTo(running, 6);
        running = step.afterCost;
        sumOfSavings += step.savings;
      }
    }
    expect(running).toBeCloseTo(result.optimizedCost, 6);
    expect(result.baselineCost - sumOfSavings).toBeCloseTo(result.optimizedCost, 6);
    expect(result.optimizedCost).toBeGreaterThanOrEqual(0);
    expect(result.optimizedCost).toBeLessThanOrEqual(result.baselineCost);
  });

  it('does not apply caching to traffic already sent to batch', () => {
    const result = optimizeWorkload({ ...workload, batchEligiblePercent: 100 });
    const caching = result.optimizationSteps.find((s) => s.name === 'Prompt Caching');
    expect(caching?.applicable).toBe(false);
  });

  it('applies exactly 20% committed-capacity discount', () => {
    const step = calculateMeterlineSavings(100);
    expect(step.savings).toBeCloseTo(20, 6);
    expect(step.afterCost).toBeCloseTo(80, 6);
  });
});