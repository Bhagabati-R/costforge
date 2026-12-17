import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Card, Badge, Button } from '../components/ui';
import { TrendingDown, Calendar, ExternalLink } from 'lucide-react';

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        await fetch(`/api/reports/${id}`);
        setLoading(false);
      } catch (e) {
        console.error('Failed to fetch report:', e);
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="primary" size="md" className="mb-4">Saved Report</Badge>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">LLM Cost Analysis</h1>
            <p className="text-slate-500">Report ID: {id}</p>
          </div>

          <Card className="text-center py-12">
            <TrendingDown className="w-16 h-16 text-accent-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Report Saved</h2>
            <p className="text-slate-600 mb-4">Your cost optimization report has been saved.</p>
            <div className="flex justify-center gap-4">
              <Button variant="secondary" leftIcon={<ExternalLink className="w-4 h-4" />}>
                Share Report
              </Button>
              <Button leftIcon={<Calendar className="w-4 h-4" />}>
                Get Price Alerts
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
