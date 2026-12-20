import { Router } from 'express';
import { supabase } from '../lib/supabase.js';

const router = Router();
const ID_RE = /^[a-f0-9]{32}$/;
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

async function loadSavings(id: string) {
  const { data, error } = await supabase
    .from('reports')
    .select('total_monthly_savings, total_annual_savings, savings_percent')
    .eq('public_id', id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    monthly: Number(data.total_monthly_savings),
    annual: Number(data.total_annual_savings),
    percent: Number(data.savings_percent),
  };
}

router.get('/api/og/:id', async (req, res) => {
  if (!ID_RE.test(req.params.id)) return res.status(404).end();
  const s = await loadSavings(req.params.id);
  if (!s) return res.status(404).end();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0f172a"/>
<text x="80" y="130" font-family="Arial, sans-serif" font-size="40" fill="#94a3b8">CostForge LLM cost report</text>
<text x="80" y="330" font-family="Arial, sans-serif" font-size="140" font-weight="700" fill="#34d399">${money(s.monthly)}/mo</text>
<text x="80" y="420" font-family="Arial, sans-serif" font-size="48" fill="#e2e8f0">potential savings (${money(s.annual)}/year, ${s.percent.toFixed(0)}% lower)</text>
<text x="80" y="560" font-family="Arial, sans-serif" font-size="32" fill="#64748b">Estimates from published list prices</text>
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  return res.send(svg);
});

router.get('/share/:id', async (req, res) => {
  if (!ID_RE.test(req.params.id)) return res.status(404).send('Not found');
  const s = await loadSavings(req.params.id);
  if (!s) return res.status(404).send('Not found');
  const id = req.params.id;
  const front = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const self = `${req.protocol}://${req.get('host')}`;
  const title = `I could save ${money(s.monthly)}/month on LLM costs`;
  const desc = `${money(s.annual)}/year potential savings, found with CostForge.`;
  const target = `${front}/report/${id}`;
  const image = `${self}/api/og/${id}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>${title}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${image}">
<meta property="og:url" content="${self}/share/${id}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${image}">
<meta http-equiv="refresh" content="0; url=${target}">
</head><body><a href="${target}">View the report</a></body></html>`);
});

export default router;