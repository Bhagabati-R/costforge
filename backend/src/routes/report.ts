import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { sendReportEmail } from '../lib/email.js';

const router = Router();

const ReportSchema = z.object({
  email: z.string().email().max(255),
  companyName: z.string().trim().max(200).optional(),
  role: z.string().trim().max(100).optional(),
  monthlySpendingBand: z.enum(['under_100', '100_500', '500_1000', '1000_5000', 'over_5000']).optional(),
  results: z.array(z.unknown()),
  workloads: z.array(z.object({
    provider: z.string().max(50),
    modelId: z.string().max(100),
    monthlyRequests: z.number().nonnegative(),
    avgInputTokens: z.number().nonnegative(),
    avgOutputTokens: z.number().nonnegative(),
    taskType: z.string().max(50),
    qualityRequirement: z.string().max(50),
    repeatedPrefixPercent: z.number().min(0).max(100),
    batchEligiblePercent: z.number().min(0).max(100),
  })).max(20).default([]),
  totals: z.object({
    baseline: z.number().nonnegative(),
    optimized: z.number().nonnegative(),
    monthlySavings: z.number(),
    annualSavings: z.number(),
    savingsPercent: z.number(),
  }),
});

router.post('/', async (req, res) => {
  const validation = ReportSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: 'Invalid report data',
      details: validation.error.flatten(),
    });
  }

  try {
    const { email, companyName, role, monthlySpendingBand, results, workloads, totals } = validation.data;

    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .upsert({ email, company_name: companyName, role, monthly_spending_band: monthlySpendingBand }, { onConflict: 'email' })
      .select('id')
      .single();

    if (leadError) throw leadError;

    const { data: report, error: reportError } = await supabase
      .from('reports')
      .insert({
        lead_id: lead.id,
        results,
        workloads,
        total_baseline_cost: totals.baseline,
        total_optimized_cost: totals.optimized,
        total_monthly_savings: totals.monthlySavings,
        total_annual_savings: totals.annualSavings,
        savings_percent: totals.savingsPercent,
      })
      .select('public_id')
      .single();

    if (reportError) throw reportError;

    const emailSent = await sendReportEmail(email, report.public_id, totals.monthlySavings);

    return res.status(201).json({
      success: true,
      data: {
        reportId: report.public_id,
        message: 'Report saved successfully',
        emailSent,
      },
    });
  } catch (error) {
    console.error('Report creation error:', error);
    return res.status(500).json({
      success: false,
      error: 'Unable to save report',
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { data: report, error } = await supabase
      .from('reports')
      .select(
        'public_id, results, workloads, total_baseline_cost, total_optimized_cost, total_monthly_savings, total_annual_savings, savings_percent, created_at'
      )
      .eq('public_id', req.params.id)
      .maybeSingle();

    if (error) throw error;

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
      });
    }

    return res.json({
      success: true,
      data: {
        id: report.public_id,
        results: report.results,
        workloads: report.workloads,
        totals: {
          baseline: Number(report.total_baseline_cost),
          optimized: Number(report.total_optimized_cost),
          monthlySavings: Number(report.total_monthly_savings),
          annualSavings: Number(report.total_annual_savings),
          savingsPercent: Number(report.savings_percent),
        },
        createdAt: report.created_at,
      },
    });
  } catch (error) {
    console.error('Report retrieval error:', error);
    return res.status(500).json({
      success: false,
      error: 'Unable to retrieve report',
    });
  }
});

export default router;
