import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Card, Badge, Button } from '../components/ui';
import { TrendingDown, ExternalLink } from 'lucide-react';

interface ReportResult {
  workloadId: string;
  baselineCost: number;
  optimizedCost: number;
  totalSavings: number;
  savingsPercent: number;
  recommendation: string;
}

interface ReportWorkload {
  provider: string;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
}

interface ReportData {
  id: string;
  results: ReportResult[];
  workloads?: ReportWorkload[];
  totals: {
    baseline: number;
    optimized: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPercent: number;
  };
  createdAt: string;
}

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch((import.meta.env.VITE_API_URL || '') + `/api/reports/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Unable to load report');
        }

        setReport(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load report');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchReport();
  }, [id]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(value);

  const shareReport = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || window.location.origin;
      await navigator.clipboard.writeText(apiBase + '/share/' + id);
      setCopied(true);
    } catch {
      setError('Unable to copy report link.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div role="main" className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="pt-32 px-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Report unavailable</h1>
          <p className="text-slate-600 mt-2">{error || 'Report not found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div role="main" className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="primary" size="md" className="mb-4">
              Saved Report
            </Badge>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              LLM Cost Analysis
            </h1>
            <p className="text-slate-500">Report ID: {report.id}</p>
            <p className="text-sm text-slate-600 mt-1">
              Created {new Date(report.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <Card>
              <p className="text-sm text-slate-500">Current Monthly Cost</p>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                {formatCurrency(report.totals.baseline)}
              </h2>
            </Card>

            <Card>
              <p className="text-sm text-slate-500">Optimized Monthly Cost</p>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                {formatCurrency(report.totals.optimized)}
              </h2>
            </Card>

            <Card>
              <p className="text-sm text-slate-500">Monthly Savings</p>
              <h2 className="text-2xl font-bold text-green-600 mt-2">
                {formatCurrency(report.totals.monthlySavings)}
              </h2>
            </Card>

            <Card>
              <p className="text-sm text-slate-500">Annual Savings</p>
              <h2 className="text-2xl font-bold text-green-600 mt-2">
                {formatCurrency(report.totals.annualSavings)}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {report.totals.savingsPercent.toFixed(1)}% cost reduction
              </p>
            </Card>
          </div>

          <Card className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingDown className="w-7 h-7 text-green-600" />
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Optimization Results
                </h2>
                <p className="text-sm text-slate-500">
                  {report.results.length} workload(s) analyzed
                </p>
              </div>
            </div>

            {report.results.length === 0 ? (
              <p className="text-slate-500">No workload details available.</p>
            ) : (
              <div className="space-y-4">
                {report.results.map((result, index) => (
                  <div key={result.workloadId || index} className="border-t border-slate-200 pt-4">
                    <h3 className="font-semibold text-slate-900">
                      Workload {index + 1}
                      {report.workloads?.[index] && (
                        <span className="block text-sm font-normal text-slate-500">
                          {report.workloads[index].modelId} ({report.workloads[index].provider}) | {report.workloads[index].monthlyRequests.toLocaleString()} requests/month | {report.workloads[index].avgInputTokens} in / {report.workloads[index].avgOutputTokens} out tokens
                        </span>
                      )}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                      <div>
                        <p className="text-xs text-slate-500">Current Cost</p>
                        <p className="font-medium">
                          {formatCurrency(result.baselineCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Optimized Cost</p>
                        <p className="font-medium">
                          {formatCurrency(result.optimizedCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Savings</p>
                        <p className="font-medium text-green-600">
                          {formatCurrency(result.totalSavings)}
                        </p>
                      </div>
                    </div>
                    {result.recommendation && (
                      <p className="text-sm text-slate-600 mt-3">
                        {result.recommendation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="flex justify-center">
            <Button
              variant="secondary"
              leftIcon={<ExternalLink className="w-4 h-4" />}
              onClick={shareReport}
            >
              {copied ? 'Link Copied!' : 'Share Report'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
