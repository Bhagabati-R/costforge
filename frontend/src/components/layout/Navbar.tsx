import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui';
import { Zap } from 'lucide-react';

// Smooth scroll to section
const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

export function Navbar() {
  const location = useLocation();
  
  // If not on home page, navigate to home first then scroll
  const handleNavClick = (sectionId: string) => {
    if (location.pathname !== '/') {
      window.location.href = '/#' + sectionId;
    } else {
      scrollToSection(sectionId);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-accent-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">CostForge</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => handleNavClick('features')} className="text-slate-600 hover:text-slate-900 transition-colors cursor-pointer">
              Features
            </button>
            <button onClick={() => handleNavClick('how-it-works')} className="text-slate-600 hover:text-slate-900 transition-colors cursor-pointer">
              How it works
            </button>
            <button onClick={() => handleNavClick('faq')} className="text-slate-600 hover:text-slate-900 transition-colors cursor-pointer">
              FAQ
            </button>
          </div>
          <Link to="/analyze">
            <Button>Analyze Costs</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
