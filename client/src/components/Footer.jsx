import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export const Footer = () => (
  <footer className="border-t border-navy-800 bg-navy-950 text-slate-400">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-navy-950" />
            </div>
            <span className="text-base font-bold text-white">HireShield</span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            "Your Career Deserves Genuine Opportunities." — An explainable risk-assessment,
            company-verification, and community warning platform helping students evaluate job and
            internship postings safely.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
            Platform
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/opportunities" className="hover:text-teal-400 transition">
                Opportunity Explorer
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="hover:text-teal-400 transition">
                How Risk Engine Works
              </Link>
            </li>
            <li>
              <Link to="/safety-guidelines" className="hover:text-teal-400 transition">
                Safety Guidelines
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-teal-400 transition">
                About Project
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
            Student Tools
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/analyze" className="hover:text-teal-400 transition">
                Analyze an Opportunity
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-teal-400 transition">
                Student Dashboard
              </Link>
            </li>
            <li>
              <Link to="/reports/new" className="hover:text-teal-400 transition">
                Report Suspicious Listing
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-teal-400 transition">
                Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-navy-800/80 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} HireShield — Smart Job & Internship Fraud Detection Platform.</p>
        <p>Risk scores indicate heuristic warning signals and are not conclusive proof of fraud.</p>
      </div>
    </div>
  </footer>
);
