import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const LeadSchema = z.object({
  email: z.string().email(),
  companyName: z.string().optional(),
  role: z.string().optional(),
  monthlySpendingBand: z.enum(['under_100', '100_500', '500_1000', '1000_5000', 'over_5000']).optional(),
});

router.post('/', async (req, res) => {
  try {
    LeadSchema.parse(req.body);
    res.json({ success: true, data: { leadId: 'generated-id', message: 'Lead captured' } });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Invalid lead data' });
  }
});

export default router;
