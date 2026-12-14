import { ShieldCheck, Lock, Scale, Users } from 'lucide-react';

export const AboutPage = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
    <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-8">
      <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
        About HireShield
      </span>
      <h1 className="text-3xl font-bold text-white mt-2">
        Your Career Deserves Genuine Opportunities.
      </h1>
      <p className="text-slate-300 mt-4 leading-relaxed">
        HireShield is a full-stack MERN cybersecurity & career-safety platform built to help
        university students and early-career job seekers evaluate suspicious job and internship
        advertisements received through WhatsApp, Telegram, social media, or unfamiliar web portals.
      </p>
      <p className="text-slate-300 mt-3 leading-relaxed">
        Instead of making opaque claims, HireShield combines an explainable heuristic risk engine,
        structural email and URL inspection, duplicate template fingerprinting, a human-reviewed
        Company Trust Database, and moderated community reporting.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-6">
        <Scale className="w-6 h-6 text-teal-400 mb-3" />
        <h3 className="font-semibold text-white">Indicative, Not Conclusively Accusatory</h3>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Heuristic risk scores highlight caution indicators and verification gaps. Final fraud
          determinations are made only after human administrative review of evidence.
        </p>
      </div>
      <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-6">
        <Lock className="w-6 h-6 text-cyan-400 mb-3" />
        <h3 className="font-semibold text-white">Privacy & Safe URL Handling</h3>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Reporter identities remain confidential on public listings, and HireShield never
          automatically visits or executes arbitrary user-submitted URLs from the backend.
        </p>
      </div>
      <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-6">
        <Users className="w-6 h-6 text-emerald-400 mb-3" />
        <h3 className="font-semibold text-white">Community-Powered Protection</h3>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Students can report misleading listings with supporting evidence so verified findings
          protect peers across campuses.
        </p>
      </div>
    </div>

    <div className="rounded-2xl border border-teal-500/30 bg-teal-500/5 p-6 flex items-start gap-4">
      <ShieldCheck className="w-6 h-6 text-teal-400 shrink-0 mt-0.5" />
      <p className="text-sm text-slate-300">
        Built with MongoDB, Express.js, React, Node.js, Tailwind CSS, Recharts, PDFKit, and JWT
        role-based access control.
      </p>
    </div>
  </div>
);
