import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui';
import { ArrowRight, DollarSign, TrendingDown, Zap, Shield, BarChart3, Clock, Cpu } from 'lucide-react';

// Smooth scroll to section
const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

export function LandingPage() {
  return (
    <div role="main" className="min-h-screen bg-slate-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Free LLM Cost Analysis
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Stop Overpaying for<br />
              <span className="text-gradient">LLM API Costs</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
              Analyze your AI workloads and discover how much you could save with smarter model selection, prompt caching, and batch processing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/analyze">
                <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Analyze My LLM Costs
                </Button>
              </Link>
              <Button variant="secondary" size="lg" onClick={() => scrollToSection('how-it-works')}>
                See How It Works
              </Button>
            </div>
          </div>
          
          {/* Dashboard Preview */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-50 to-transparent z-10 pointer-events-none" />
            <div className="bg-white rounded-2xl shadow-elevated border border-slate-200 p-6 max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-slate-50 rounded-xl p-6">
                  <p className="text-sm text-slate-500 mb-1">Current Monthly Spend</p>
                  <p className="text-3xl font-bold text-slate-900">$12,450</p>
                </div>
                <div className="bg-accent-50 rounded-xl p-6">
                  <p className="text-sm text-accent-600 mb-1">Potential Monthly Savings</p>
                  <p className="text-3xl font-bold text-accent-700">$8,720</p>
                </div>
                <div className="bg-primary-50 rounded-xl p-6">
                  <p className="text-sm text-primary-600 mb-1">Savings Rate</p>
                  <p className="text-3xl font-bold text-primary-700">70%</p>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-r from-slate-100 to-slate-50 rounded-xl flex items-center justify-center text-slate-600">
                [ Savings Breakdown Chart ]
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">The Hidden Cost Problem</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Cpu, title: 'Overusing Frontier Models', desc: 'Many tasks don\'t need GPT-4 or Claude Opus' },
              { icon: Clock, title: 'Ignoring Prompt Caching', desc: 'Repeated prompts cost 90% less with caching' },
              { icon: BarChart3, title: 'Missing Batch Discounts', desc: 'Non-urgent requests can save 50% with batch' },
              { icon: TrendingDown, title: 'No Cost Visibility', desc: 'Teams don\'t know where money is going' },
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 rounded-xl p-6">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { step: 1, title: 'Describe Workload', desc: 'Enter your LLM usage manually or describe in plain English' },
              { step: 2, title: 'Analyze Spending', desc: 'We calculate your current costs using official pricing' },
              { step: 3, title: 'Find Alternatives', desc: 'Discover cheaper models that meet your quality needs' },
              { step: 4, title: 'Calculate Savings', desc: 'See savings from caching, batching, and routing' },
              { step: 5, title: 'Save & Share', desc: 'Get a shareable report with all recommendations' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Powerful Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: DollarSign, title: 'Accurate Pricing', desc: 'Real prices from OpenAI, Anthropic, Google, Mistral, DeepSeek & Groq' },
              { icon: Shield, title: 'Quality-Aware', desc: 'Recommendations respect your quality requirements for each task' },
              { icon: TrendingDown, title: 'Multiple Savings Levers', desc: 'Model substitution, caching, batching, and intelligent routing' },
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 rounded-xl p-8">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: 'Is my data stored?', a: 'Your workload data is processed in real-time. Saved reports are stored with unique IDs but no personal information is required.' },
              { q: 'How accurate is this?', a: 'We use official pricing from providers and deterministic calculations. Actual costs may vary based on your specific usage patterns.' },
              { q: 'Do I need an account?', a: 'No! You can analyze your costs without creating an account. Email is only requested if you want to save your report.' },
              { q: 'Which LLM providers are supported?', a: 'We support OpenAI, Anthropic, Google Gemini, Mistral AI, DeepSeek, and Groq (hosted open-weight models).' },
              { q: 'How are savings calculated?', a: 'Savings are calculated using published provider pricing, documented model tiers, and realistic optimization assumptions.' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-2">{item.q}</h3>
                <p className="text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Optimize Your LLM Costs?</h2>
          <p className="text-primary-100 mb-8">Start your free analysis in under 2 minutes.</p>
          <Link to="/analyze">
            <Button variant="secondary" size="lg">Get Started Free</Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
