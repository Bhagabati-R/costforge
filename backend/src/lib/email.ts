import { Resend } from 'resend';

export async function sendReportEmail(to: string, reportId: string, monthlySavings: number): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('RESEND_API_KEY not set; skipping report email');
    return false;
  }
  const base = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const link = `${base}/report/${reportId}`;
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'CostForge <onboarding@resend.dev>',
      to,
      subject: `Your CostForge report: $${Math.round(monthlySavings).toLocaleString('en-US')}/month potential savings`,
      html: `<p>Thanks for using CostForge.</p><p>Your LLM cost report is ready:</p><p><a href="${link}">${link}</a></p><p>Estimates use published list prices and your inputs. Actual savings may differ.</p>`,
    });
    if (error) {
      console.error('Resend error:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.error('Email send failed:', e instanceof Error ? e.message : e);
    return false;
  }
}