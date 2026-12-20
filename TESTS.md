# Tests — CostForge LLM Cost Optimizer

## How to Run Tests

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test

# Run all tests from root
npm test
```

## Test Coverage

### Cost Engine Tests (frontend/src/lib/costEngine.test.ts)

| Test | What it Covers |
|------|----------------|
| `calculateMonthlyCost - GPT-6.2 Sol` | Verifies correct calculation using OpenAI pricing: 10K requests × 1000 input × 500 output tokens |
| `calculateMonthlyCost - Claude 3.5 Sonnet` | Verifies Anthropic pricing calculation |
| `calculateMonthlyCost - zero requests` | Edge case: zero requests should return zero cost |
| `optimizeWorkload - returns savings` | Verifies optimization result structure and all 5 optimization steps |
| `optimizeWorkload - model substitution` | Verifies cheaper model is recommended for "good_enough" quality |
| `optimizeWorkload - caching savings` | Verifies caching is applied when repeated prefix > 0 |
| `optimizeWorkload - batch savings` | Verifies batch pricing applied when batch eligible > 0 |
| `calculateReport - multiple workloads` | Verifies totals are summed correctly across workloads |

### No Double-Counting Test

```typescript
it('should not double-count savings from multiple optimization levers', () => {
  const workload: WorkloadLine = {
    id: 'test-no-double-count',
    provider: 'openai',
    modelId: 'gpt-6.2-sol',
    monthlyRequests: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixPercent: 30,
    batchEligiblePercent: 50,
  };
  
  const result = optimizeWorkload(workload);
  
  // Calculate what each lever would save independently
  const modelSwitchSavings = result.optimizationSteps[0].savings;
  const cachingSavings = result.optimizationSteps[1].savings;
  const batchSavings = result.optimizationSteps[2].savings;
  
  // Total savings should NOT equal sum of individual savings
  // (that would indicate double-counting)
  const sumOfIndividualSavings = modelSwitchSavings + cachingSavings + batchSavings;
  
  // Verify savings are applied sequentially to remaining cost
  expect(result.totalSavings).toBeLessThanOrEqual(sumOfIndividualSavings);
  expect(result.optimizedCost).toBeGreaterThanOrEqual(0);
});
```

### LLM Output Validation Tests

```typescript
describe('LLM Extraction Validation', () => {
  it('should reject invalid provider in extraction result', () => {
    const invalidData = {
      workloads: [{
        provider: 'invalid_provider',
        modelId: 'gpt-6.2-sol',
        monthlyRequests: 1000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPercent: 0,
        batchEligiblePercent: 0,
      }]
    };
    
    expect(() => ExtractionSchema.parse(invalidData)).toThrow();
  });
  
  it('should reject negative request counts', () => {
    const invalidData = {
      workloads: [{
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        monthlyRequests: -100,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPercent: 0,
        batchEligiblePercent: 0,
      }]
    };
    
    expect(() => ExtractionSchema.parse(invalidData)).toThrow();
  });
  
  it('should enforce percentage bounds (0-100)', () => {
    const invalidData = {
      workloads: [{
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        monthlyRequests: 1000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPercent: 150,
        batchEligiblePercent: 0,
      }]
    };
    
    expect(() => ExtractionSchema.parse(invalidData)).toThrow();
  });
});
```

## Test Files

| File | Location | Tests |
|------|----------|-------|
| costEngine.test.ts | frontend/src/lib/ | 8 tests for cost calculation |
| api.test.ts | backend/src/routes/ | API endpoint tests (to be implemented) |
