import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Button, Card, Badge, Input } from '../components/ui';
import { calculateReport } from '../lib/costEngine';
import type { WorkloadLine, WorkloadOptimizationResult } from '../types';
import { TrendingDown, DollarSign, ArrowRight } from 'lucide-react';

export function ResultsPage() {
  const navigate = useNavigate();
  const [results, setResults] = useState<WorkloadOptimizationResult[]>([]);
  const [totals, setTotals] = useState({ baseline: 0, optimized: 0, monthlySavings: 0, annualSavings: 0, savingsPercent: 0 });
  const [email, setEmail] = useState('');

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
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, results, totals, workloads: JSON.parse(localStorage.getItem('costforge_workloads') || '[]') }),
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

          {/* Savings Breakdown Chart Placeholder */}
          <Card className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Savings Breakdown</h2>
            <div className="h-64 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <TrendingDown className="w-12 h-12 text-accent-500 mx-auto mb-2" />
                <p className="text-slate-500">Savings visualization will render here</p>
                <p className="text-sm text-slate-600">Model substitution, caching, batch, routing</p>
              </div>
            </div>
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
              </Card>
            ))}
          </div>

          {/* Lead Capture */}
          <Card className="bg-gradient-to-r from-primary-50 to-accent-50 border-primary-200">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Save Your Report</h2>
              <p className="text-slate-600 mb-4">Get a shareable link and receive price drop alerts</p>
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
                  <Button variant="accent" size="sm" className="mt-3">Learn More</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
