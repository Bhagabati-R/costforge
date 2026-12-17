import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const WorkloadSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string().min(1),
  monthlyRequests: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum(['chat', 'classification', 'summarization', 'code_generation', 'rag_qa', 'agentic']),
  qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchEligiblePercent: z.number().min(0).max(100),
});

router.post('/calculate', async (req, res) => {
  try {
    const workloads = z.array(WorkloadSchema).parse(req.body.workloads);
    // Cost calculation will be imported from lib
    res.json({ success: true, data: { workloads, message: 'Calculation endpoint ready' } });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Invalid workload data' });
  }
});

export default router;
