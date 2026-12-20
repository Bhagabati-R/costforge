import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Button, Card, Badge, Input } from '../components/ui';
import { calculateReport } from '../lib/costEngine';
import type { WorkloadLine, WorkloadOptimizationResult } from '../types';
import { DollarSign, ArrowRight } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function ResultsPage() {
  const navigate = useNavigate();
  const [results, setResults] = useState<WorkloadOptimizationResult[]>([]);
  const [totals, setTotals] = useState({ baseline: 0, optimized: 0, monthlySavings: 0, annualSavings: 0, savingsPercent: 0 });
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('costforge_workloads');
    if (stored) {
      try {
        const workloads: WorkloadLine[] = JSON.parse(stored).map((w: Omit<WorkloadLine, "id">, i: number) => ({
          ...w,
          id: `workload-${i}`,
        }));
        const report = calculateReport(workloads);
        setResults(report.results);
        setTotals(report.totals);
      } catch (e) {
        console.error('Failed to load workloads:', e);
      }
    }
  }, []);

  const handleSaveReport = async () => {
    if (!email) return;
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, companyName: company.trim() || undefined, role: role.trim() || undefined, monthlySpendingBand: spendBand || undefined, results, totals, workloads: JSON.parse(localStorage.getItem('costforge_workloads') || '[]') }),
      });
      const data = await res.json();
      if (data.success) {
        navigate(`/report/${data.data.reportId}`);
      }
    } catch (e) {
      console.error('Failed to save report:', e);
    }
  };

  const formatCurrency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const LEVERS: Array<{ step: string; label: string }> = [
    { step: 'Model Substitution', label: 'Downgrade' },
    { step: 'Prompt Caching', label: 'Caching' },
    { step: 'Batch Processing', label: 'Batch' },
    { step: 'Intelligent Routing', label: 'Routing' },
    { step: 'Meterline Committed Capacity', label: 'Meterline 20%' },
  ];
  const leverData = LEVERS.map(({ step, label }) => ({
    name: label,
    savings: Math.round(results.reduce((sum, r) => sum + (r.optimizationSteps.find((s) => s.name === step)?.savings ?? 0), 0) * 100) / 100,
  }));

  return (
    <div role="main" className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="accent" size="md" className="mb-4">Analysis Complete</Badge>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Your Cost Optimization Report</h1>
            <p className="text-slate-600">Based on {results.length} workload{results.length !== 1 ? 's' : ''}</p>
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center">
              <p className="text-sm text-slate-500 mb-1">Current Monthly Cost</p>
              <p className="text-3xl font-bold text-slate-900">{formatCurrency(totals.baseline)}</p>
            </Card>
            <Card className="text-center bg-accent-50 border-accent-200">
              <p className="text-sm text-accent-600 mb-1">Optimized Cost</p>
              <p className="text-3xl font-bold text-accent-700">{formatCurrency(totals.optimized)}</p>
            </Card>
            <Card className="text-center bg-primary-50 border-primary-200">
              <p className="text-sm text-primary-600 mb-1">Monthly Savings</p>
              <p className="text-3xl font-bold text-primary-700">{formatCurrency(totals.monthlySavings)}</p>
            </Card>
            <Card className="text-center">
              <p className="text-sm text-slate-500 mb-1">Annual Savings</p>
              <p className="text-3xl font-bold text-slate-900">{formatCurrency(totals.annualSavings)}</p>
              <Badge variant="accent" className="mt-2">{totals.savingsPercent.toFixed(1)}% savings</Badge>
            </Card>
          </div>

          {/* Savings by lever */}
          <Card className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Savings Breakdown by Lever</h2>
            <div role="img" aria-label={'Monthly savings by lever: ' + leverData.map((d) => d.name + ' ' + formatCurrency(d.savings)).join(', ')} className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leverData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(v: number) => '$' + v} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="savings" fill="#047857" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2 text-sm text-slate-700">
              {leverData.map((d) => (
                <li key={d.name}><span className="font-medium">{d.name}:</span> {formatCurrency(d.savings)}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-600">Levers are applied in order (downgrade, caching, batch, routing, then the assumed flat 20% Meterline discount), each on the cost left by the one before.</p>
          </Card>

          {/* Workload Results */}
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Workload Details</h2>
          <div className="space-y-4 mb-8">
            {results.map((result, i) => (
              <Card key={result.workloadId}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Badge variant="slate" className="mb-2">Workload #{i + 1}</Badge>
                    <h3 className="font-semibold text-slate-900">
                      {result.originalModel.displayName} → {result.recommendedModel.displayName}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Savings</p>
                    <p className="text-xl font-bold text-accent-600">{formatCurrency(result.totalSavings)}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs text-slate-500">Baseline</p>
                    <p className="font-semibold">{formatCurrency(result.baselineCost)}</p>
                  </div>
                  <div className="bg-accent-50 rounded-lg p-3">
                    <p className="text-xs text-accent-600">Optimized</p>
                    <p className="font-semibold text-accent-700">{formatCurrency(result.optimizedCost)}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs text-slate-500">Savings %</p>
                    <p className="font-semibold">{result.savingsPercent.toFixed(1)}%</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs text-slate-500">Quality Tier</p>
                    <p className="font-semibold">{result.recommendedModel.qualityTier}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3">
                  <strong>Recommendation:</strong> {result.recommendation}
                </p>
                {result.topAlternatives.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-slate-900 mb-2">Top alternatives</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {result.topAlternatives.slice(0, 3).map((alt) => (
                        <li key={alt.model.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                          <p className="font-semibold text-slate-900">{alt.model.displayName}</p>
                          <p className="text-slate-700">{formatCurrency(alt.monthlyCost)}/month | {alt.qualityTier}</p>
                          <p className="text-slate-600 mt-1">{alt.tradeoffs[0] ?? alt.advantages[0] ?? ''}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Lead Capture */}
          <Card className="bg-gradient-to-r from-primary-50 to-accent-50 border-primary-200">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Save Your Report</h2>
              <p className="text-slate-600 mb-4">Get a shareable link and a copy of your report by email</p>
              <div className="max-w-md mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 text-left">
                <div>
                  <label htmlFor="lead-company" className="block text-xs text-slate-700 mb-1">Company (optional)</label>
                  <input id="lead-company" maxLength={200} value={company} onChange={(e) => setCompany(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                </div>
                <div>
                  <label htmlFor="lead-role" className="block text-xs text-slate-700 mb-1">Role (optional)</label>
                  <input id="lead-role" maxLength={100} value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                </div>
                <div>
                  <label htmlFor="lead-band" className="block text-xs text-slate-700 mb-1">Monthly LLM spend (optional)</label>
                  <select id="lead-band" value={spendBand} onChange={(e) => setSpendBand(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900">
                    <option value="">Prefer not to say</option>
                    <option value="under_100">Under $100</option>
                    <option value="100_500">$100 to $500</option>
                    <option value="500_1000">$500 to $1,000</option>
                    <option value="1000_5000">$1,000 to $5,000</option>
                    <option value="over_5000">Over $5,000</option>
                  </select>
                </div>
              </div>
              <div className="max-w-md mx-auto flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSaveReport} rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Save Report
                </Button>
              </div>
            </div>
          </Card>

          {/* Small savings: be honest */}
          {results.length > 0 && totals.monthlySavings < 50 && (
            <Card className="mt-6 bg-slate-100 border-slate-300">
              <h3 className="font-semibold text-slate-900">Your setup is already close to efficient</h3>
              <p className="text-sm text-slate-700">
                We found about {formatCurrency(totals.monthlySavings)}/month in savings, so there is not much to gain right now and we will not invent more.
                Enter your email above to be told when prices drop for your stack.
              </p>
            </Card>
          )}
{/* High Savings Message */}
          {totals.monthlySavings > 1000 && (
            <Card className="mt-6 bg-accent-50 border-accent-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-accent-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-accent-900">High Savings Potential!</h3>
                  <p className="text-sm text-accent-700">
                    With over {formatCurrency(totals.monthlySavings)}/month in potential savings, you could benefit from 
                    Meterline's committed capacity program for additional discounts.
                  </p>
                  <Button variant="accent" size="sm" className="mt-3" type="button" onClick={() => document.getElementById('lead-company')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Save my report</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
