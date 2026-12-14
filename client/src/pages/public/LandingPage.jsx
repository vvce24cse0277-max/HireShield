import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Globe,
  MailCheck,
  Building2,
  CopyCheck,
  FileDown,
  Users,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { RiskBadge } from '../../components/RiskBadge';

export const LandingPage = () => {
  const [stats, setStats] = useState(null);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    api
      .get('/public/stats')
      .then((res) => setStats(res.data.stats))
      .catch(() => {});
    api
      .get('/reports/public-warnings')
      .then((res) => setWarnings((res.data.warnings || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: Search,
      title: 'Explainable Risk Scoring',
      desc: 'Scores opportunities from 0–100 with transparent rule breakdowns, never black-box verdicts.',
    },
    {
      icon: Globe,
      title: 'Safe URL Inspection',
      desc: 'Flags URL shorteners, IP-hosted links, suspicious TLDs, and lookalike domains without fetching untrusted pages.',
    },
    {
      icon: MailCheck,
      title: 'Recruiter Email Checks',
      desc: 'Detects generic webmail impersonation, disposable domains, and corporate domain mismatches.',
    },
    {
      icon: Building2,
      title: 'Company Trust Registry',
      desc: 'Cross-references listings against admin-reviewed company records and official career domains.',
    },
    {
      icon: CopyCheck,
      title: 'Duplicate Scam Detection',
      desc: 'Generates structural fingerprints and checks text similarity to spot recycled fraudulent templates.',
    },
    {
      icon: FileDown,
      title: 'Downloadable PDF Reports',
      desc: 'Export structured risk reports with detected red flags, trust signals, and safety precautions.',
    },
  ];

  return (
    <div className="bg-navy-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-navy-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(20,184,166,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(6,182,212,0.12),_transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Your Career Deserves Genuine Opportunities.</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Not Every Opportunity Is{' '}
                <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                  What It Seems.
                </span>
              </h1>
              <p className="mt-5 text-lg text-slate-300 max-w-2xl leading-relaxed">
                Analyze. Verify. Stay Protected. Make smarter career decisions with HireShield.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-navy-950 font-bold text-sm shadow-xl shadow-teal-500/20 transition"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Analyze an Opportunity
                </Link>
                <Link
                  to="/opportunities"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-navy-600 bg-navy-900/80 hover:border-teal-500/50 text-slate-100 font-semibold text-sm transition"
                >
                  Explore Platform
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Real DB Stats Strip */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-navy-800/80">
                <div>
                  <p className="text-2xl font-bold font-mono text-white">
                    {stats ? stats.totalAnalyses : '—'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Analyses Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono text-emerald-400">
                    {stats ? stats.verifiedCompanies : '—'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Verified Companies</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono text-amber-400">
                    {stats ? stats.reviewedWarnings : '—'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Reviewed Warnings</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono text-cyan-400">
                    {stats ? stats.totalJobs : '—'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Tracked Listings</p>
                </div>
              </div>
            </div>

            {/* Sample Risk Assessment Visualization Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                      Sample Risk Breakdown
                    </p>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      Summer Intern — Unverified Portal
                    </h3>
                  </div>
                  <RiskBadge level="High Risk" score={85} />
                </div>

                <div className="h-3 rounded-full bg-navy-800 overflow-hidden mb-5 border border-navy-700">
                  <div className="h-full w-[85%] rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-rose-200">
                        Registration Fee Requested (+30 pts)
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        Asks candidates to pay a deposit prior to onboarding.
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-amber-200">
                        Domain Mismatch & Shortened URL (+35 pts)
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        Free webmail address paired with a bit.ly redirect.
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-emerald-200">
                        Explainable Assessment — Never Guesswork
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        Every score explains exact signals and actionable precautions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 border-b border-navy-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-white">How HireShield Protects Students</h2>
            <p className="text-slate-400 mt-2 text-sm">
              Three transparent steps from suspicious WhatsApp/LinkedIn forward to informed decision.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Submit Opportunity Details',
                desc: 'Paste the job title, company name, description, recruiter email, application link, and any fee requests.',
              },
              {
                step: '02',
                title: 'Multi-Layer Heuristic Analysis',
                desc: 'Our backend evaluates keywords, email/URL structure, salary claims, duplicate fingerprints, and our Company Trust Database.',
              },
              {
                step: '03',
                title: 'Inspect Report & Stay Safe',
                desc: 'Review the 0–100 risk gauge, download a PDF report, bookmark safe roles, or file a community warning for admin review.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-navy-700/80 bg-navy-900/60 p-6 hover:border-teal-500/40 transition"
              >
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold text-white mt-4">{item.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 border-b border-navy-800/70 bg-navy-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white">Built-In Security & Verification Modules</h2>
              <p className="text-slate-400 mt-2 text-sm">
                Designed to surface warning signals clearly without falsely accusing legitimate employers.
              </p>
            </div>
            <Link
              to="/how-it-works"
              className="text-sm font-medium text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
            >
              View Scoring Methodology <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6 hover:border-cyan-500/40 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{f.title}</h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Public Reviewed Community Warnings & Safety Tips */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Reviewed Community Warnings</h3>
              </div>
              <Link to="/opportunities" className="text-xs text-teal-400 hover:underline">
                Browse All
              </Link>
            </div>
            {warnings.length === 0 ? (
              <p className="text-sm text-slate-400">
                Reviewed community alerts appear here once administrators validate submitted reports.
              </p>
            ) : (
              <div className="space-y-3">
                {warnings.map((w) => (
                  <Link
                    key={w._id}
                    to={`/opportunities/${w.jobId?._id}`}
                    className="block p-4 rounded-xl border border-navy-700 bg-navy-950/70 hover:border-amber-500/40 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-white truncate">
                        {w.jobId?.title}
                      </p>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 shrink-0">
                        {w.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {w.jobId?.companyName} • Reason: {w.reason}
                    </p>
                    {w.adminRemarks && (
                      <p className="text-xs text-slate-300 mt-2 line-clamp-2">{w.adminRemarks}</p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-teal-400" />
                <h3 className="text-lg font-bold text-white">Essential Student Safety Tips</h3>
              </div>
              <Link to="/safety-guidelines" className="text-xs text-teal-400 hover:underline">
                Full Guide
              </Link>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                Never pay registration, training, laptop, or security fees to apply for an internship.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                Verify that recruiter emails match the company’s genuine corporate domain.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                Remember that HTTPS encryption alone does not prove a career portal is authentic.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                Never share Aadhaar, PAN, bank OTPs, or CVVs via WhatsApp or Telegram forms.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
