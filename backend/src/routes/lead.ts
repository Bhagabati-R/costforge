import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';

const router = Router();

const LeadSchema = z.object({
  email: z.string().email(),
  companyName: z.string().optional(),
  role: z.string().optional(),
  monthlySpendingBand: z.enum([
    'under_100',
    '100_500',
    '500_1000',
    '1000_5000',
    'over_5000'
  ]).optional(),
});

router.post('/', async (req, res) => {
  const validation = LeadSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: 'Invalid lead data',
      details: validation.error.flatten(),
    });
  }

  const lead = validation.data;

  try {
    const { data, error } = await supabase
      .from('leads')
      .insert({
        email: lead.email,
        company_name: lead.companyName,
        role: lead.role,
        monthly_spending_band: lead.monthlySpendingBand,
      })
      .select('id')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          error: 'This email is already registered.',
        });
      }

      console.error('Lead insertion error:', error.message);

      return res.status(500).json({
        success: false,
        error: 'Unable to save lead information.',
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        leadId: data.id,
        message: 'Lead captured successfully',
      },
    });
  } catch (error) {
    console.error('Lead API error:', error);

    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
});

export default router;
