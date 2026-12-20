import { describe, it, expect, afterEach, vi } from 'vitest';
import { extractWorkloads } from './ollama.js';

const answer = JSON.stringify({
  workloads: [
    {
      provider: 'openai',
      modelId: 'gpt-6.2-sol',
      monthlyRequests: 20000,
      avgInputTokens: 1000,
      avgOutputTokens: 300,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixPercent: 40,
      batchEligiblePercent: 0,
    },
  ],
});

describe('hosted (Groq) AI intake', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GROQ_API_KEY;
    delete process.env.AI_ENABLED;
  });

  it('calls Groq when GROQ_API_KEY is set and reads the answer', async () => {
    process.env.GROQ_API_KEY = 'test-key';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: answer } }] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const result = await extractWorkloads('We run a support chatbot on GPT-6.2 Sol with 20k chats a month.');
    expect(String(fetchMock.mock.calls[0][0])).toContain('groq.com');
    expect(result.success).toBe(true);
  });

  it('falls back to the manual form when Groq returns an error', async () => {
    process.env.GROQ_API_KEY = 'test-key';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    const result = await extractWorkloads('We run a support chatbot with 20k chats a month.');
    expect(result.success).toBe(false);
  });
});
