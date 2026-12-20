import { afterEach, describe, expect, it, vi } from 'vitest';
import { extractWorkloads } from './ollama.js';
import { groundWorkload } from './grounding.js';

function fakeOllama(content: string) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ message: { content } }),
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.AI_ENABLED;
});

describe('LLM output validation', () => {
  it('rejects JSON that does not match the schema and asks for manual entry', async () => {
    fakeOllama(JSON.stringify({ workloads: [{ provider: 'not-a-provider', monthlyRequests: 'lots' }] }));
    const result = await extractWorkloads('We run a chatbot on gpt-4o with 10k chats a month.');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.reason).toBe('invalid_output');
  });

  it('rejects text that is not JSON at all', async () => {
    fakeOllama('Sure! Here is your answer: about $500 a month.');
    const result = await extractWorkloads('We run a chatbot on gpt-4o with 10k chats a month.');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.reason).toBe('invalid_output');
  });

  it('falls back to manual when the AI service is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('connection refused')));
    const result = await extractWorkloads('We run a chatbot on gpt-4o with 10k chats a month.');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.reason).toBe('unavailable');
  });

  it('does not call the AI at all when it is disabled', async () => {
    process.env.AI_ENABLED = 'false';
    const spy = vi.fn();
    vi.stubGlobal('fetch', spy);
    const result = await extractWorkloads('We run a chatbot on gpt-4o with 10k chats a month.');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.reason).toBe('disabled');
    expect(spy).not.toHaveBeenCalled();
  });

  it('marks null fields as inferred and fills safe defaults', async () => {
    fakeOllama(JSON.stringify({ workloads: [{ provider: 'openai', modelId: 'gpt-4o', monthlyRequests: 40000, avgInputTokens: null }] }));
    const result = await extractWorkloads('We run a support bot on gpt-4o, about 40k chats a month.');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.workloads[0].avgInputTokens).toBe(1000);
      expect(result.workloads[0].inferredFields).toContain('avgInputTokens');
      expect(result.workloads[0].inferredFields).not.toContain('monthlyRequests');
    }
  });
});

describe('grounding of AI values against the user text', () => {
  it('resets invented numbers and quality, and derives the provider from the model name', () => {
    const wrong = {
      provider: 'google' as const,
      modelId: 'gpt-4o',
      monthlyRequests: 40000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: 'chat' as const,
      qualityRequirement: 'must_stay_frontier' as const,
      repeatedPrefixPercent: 10,
      batchEligiblePercent: 100,
      inferredFields: [] as string[],
    };
    const out = groundWorkload(wrong, 'We run a support bot on GPT-4o, about 40k chats a month.');
    expect(out.provider).toBe('openai');
    expect(out.monthlyRequests).toBe(40000);
    expect(out.batchEligiblePercent).toBe(0);
    expect(out.qualityRequirement).toBe('good_enough');
    expect(out.inferredFields).toEqual(expect.arrayContaining(['avgInputTokens', 'batchEligiblePercent', 'qualityRequirement']));
    expect(out.inferredFields).not.toContain('monthlyRequests');
  });
});