import { Router } from 'express';
import { z } from 'zod';
import { extractWorkloads } from '../lib/openai.js';
import { checkSpendingCap, recordSpending } from '../lib/spendingCap.js';

const router = Router();

const ExtractSchema = z.object({
  text: z.string().min(10).max(2000),
});

router.post('/', async (req, res) => {
  try {
    const { text } = ExtractSchema.parse(req.body);
    
    // Check spending cap before making API call
    const { allowed } = await checkSpendingCap();
    if (!allowed) {
      return res.status(429).json({ 
        success: false, 
        error: 'Daily AI usage limit reached. Please use manual workload entry.',
        fallback: 'manual'
      });
    }

    // Perform AI extraction
    const result = await extractWorkloads(text);
    
    // Record estimated spending (GPT-4o-mini is ~$0.01 per request)
    if (result.success) {
      await recordSpending(0.01);
    }
    
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Extraction error:', error);
    res.status(400).json({ 
      success: false, 
      error: 'Failed to extract workloads. Please use manual entry.',
      fallback: 'manual'
    });
  }
});

export default router;
