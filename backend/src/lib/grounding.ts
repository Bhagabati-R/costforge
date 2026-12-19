import type { ExtractedWorkload } from './ollama.js';

// Safe defaults used when a number was not actually stated by the user.
const SAFE = {
  monthlyRequests: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 300,
  repeatedPrefixPercent: 0,
  batchEligiblePercent: 0,
} as const;

const PROVIDER_BY_MODEL: Array<[RegExp, ExtractedWorkload['provider']]> = [
  [/gpt|chatgpt|\bo[134]\b/i, 'openai'],
  [/claude|haiku|sonnet|opus/i, 'anthropic'],
  [/gemini|gemma/i, 'google'],
  [/mistral|mixtral|codestral|ministral/i, 'mistral'],
  [/deepseek/i, 'deepseek'],
  [/llama|qwen/i, 'groq'],
];

const QUALITY_WORDS = /frontier|best|top[- ]tier|premium|cheap|budget|lowest cost|good enough|fine with/i;

function numbersIn(text: string): Set<number> {
  const found = new Set<number>();
  for (const m of text.matchAll(/(\d[\d,]*(?:\.\d+)?)([kKmM])?\b/g)) {
    const base = parseFloat(m[1].replace(/,/g, ''));
    if (Number.isNaN(base)) continue;
    const mult = m[2] ? (m[2].toLowerCase() === 'k' ? 1e3 : 1e6) : 1;
    found.add(base * mult);
  }
  return found;
}

const squash = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');

// Code, not the model, decides which values were really stated by the user.
export function groundWorkload(w: ExtractedWorkload, text: string): ExtractedWorkload {
  const out: ExtractedWorkload = { ...w };
  const inferred = new Set(w.inferredFields);
  const nums = numbersIn(text);

  if (out.modelId && !squash(text).includes(squash(out.modelId))) {
    out.modelId = '';
    inferred.add('modelId');
  }

  const match = PROVIDER_BY_MODEL.find(([re]) => re.test(out.modelId));
  if (out.modelId && match) {
    out.provider = match[1];
    inferred.delete('provider');
  } else if (!text.toLowerCase().includes(out.provider)) {
    inferred.add('provider');
  }

  for (const key of Object.keys(SAFE) as Array<keyof typeof SAFE>) {
    if (!inferred.has(key) && !nums.has(out[key])) {
      out[key] = SAFE[key];
      inferred.add(key);
    }
  }

  if (!inferred.has('qualityRequirement') && !QUALITY_WORDS.test(text)) {
    out.qualityRequirement = 'good_enough';
    inferred.add('qualityRequirement');
  }

  return { ...out, inferredFields: [...inferred] };
}