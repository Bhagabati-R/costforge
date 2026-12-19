import { Router } from 'express';
import { z } from 'zod';
import { extractWorkloads } from '../lib/ollama.js';

const router = Router();

const ExtractSchema = z.object({
  text: z.string().trim().min(10).max(2000),
});

router.post('/', async (req, res) => {
  const parsed = ExtractSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: 'Please describe your workload in 10 to 2000 characters.',
      fallback: 'manual',
    });
  }

  // Local Ollama has no billing, so no spending is recorded here.
  // If a paid cloud LLM is ever added, check and record the daily cap in this route.
  const result = await extractWorkloads(parsed.data.text);

  if (!result.success) {
    return res.json({ success: false, error: result.message, reason: result.reason, fallback: 'manual' });
  }
  return res.json({ success: true, data: result });
});

export default router;