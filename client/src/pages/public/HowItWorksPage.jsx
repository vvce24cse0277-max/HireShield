import { Link } from 'react-router-dom';
import { Sliders, Mail, Globe, Copy, Building2, ArrowRight } from 'lucide-react';

export const HowItWorksPage = () => {
  const weights = [
    { rule: 'Registration or Application Fee Request', points: '+30', type: 'risk' },
    { rule: 'Flagged Company in Trust Registry', points: '+25', type: 'risk' },
    { rule: 'Suspicious / Mismatched / Free Recruiter Email', points: '+20', type: 'risk' },
    { rule: 'Guaranteed Selection / No-Interview Claim', points: '+15', type: 'risk' },
    { rule: 'Unrealistic Salary or Stipend Claim', points: '+15', type: 'risk' },
    { rule: 'Suspicious / Shortened / Impersonated URL', points: '+15', type: 'risk' },
    { rule: 'Unnecessary Sensitive Personal Info Request', points: '+15', type: 'risk' },
    { rule: 'Duplicate of Previously Flagged Listing', points: '+15', type: 'risk' },
    { rule: 'Urgent Payment Pressure / Informal Messaging Only', points: '+10', type: 'risk' },
    { rule: 'Missing Company or Recruiter Information', points: '+10', type: 'risk' },
    { rule: 'Admin-Verified Company Record (no domain conflict)', points: '-20', type: 'trust' },
    { rule: 'Official Verified Company Email Domain', points: '-10', type: 'trust' },
    { rule: 'Official Verified Company Website (HTTPS)', points: '-10', type: 'trust' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
          Explainable Architecture
        </span>
        <h1 className="text-3xl font-bold text-white mt-2">How the Risk Assessment Engine Works</h1>
        <p className="text-slate-400 mt-2 max-w-3xl">
          Every submission passes through modular analyzers in the backend. Overlapping signals are
          deduplicated to avoid double-counting, and final scores are bounded between 0 and 100.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Sliders, title: 'Keyword Analyzer', desc: 'Fees, urgency, guarantees, Aadhaar/PAN/OTP requests.' },
          { icon: Mail, title: 'Email Analyzer', desc: 'Syntax, disposable/free providers, official domain match.' },
          { icon: Globe, title: 'URL Analyzer', desc: 'Shorteners, IP URLs, risky TLDs, brand impersonation.' },
          { icon: Copy, title: 'Duplicate & Company', desc: 'SHA-256 fingerprint, text similarity, Trust DB lookup.' },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.title} className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5">
              <Icon className="w-5 h-5 text-teal-400 mb-3" />
              <h3 className="font-semibold text-white text-sm">{m.title}</h3>
              <p className="text-xs text-slate-400 mt-1.5">{m.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-navy-700 bg-navy-900/70 overflow-hidden">
        <div className="p-6 border-b border-navy-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Configurable Scoring Calibration</h2>
            <p className="text-xs text-slate-400 mt-1">
              0–29: Low Risk • 30–59: Medium Risk • 60–100: High Risk
            </p>
          </div>
          <Building2 className="w-5 h-5 text-cyan-400" />
        </div>
        <div className="divide-y divide-navy-800">
          {weights.map((w) => (
            <div key={w.rule} className="px-6 py-3 flex items-center justify-between text-sm">
              <span className="text-slate-200">{w.rule}</span>
              <span
                className={`font-mono font-semibold px-2.5 py-0.5 rounded-md text-xs ${
                  w.type === 'risk'
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {w.points}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition"
        >
          Test an Opportunity Now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
