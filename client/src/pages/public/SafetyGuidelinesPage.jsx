import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const SafetyGuidelinesPage = () => {
  const redFlags = [
    'Demanding registration, training, ID card, laptop deposit, or document verification fees.',
    'Promising guaranteed selection or issuing offer letters without a technical or HR interview.',
    'Recruiters using @gmail.com / @yahoo.com while claiming to represent major enterprises.',
    'Redirecting to bit.ly shorteners, raw IP URLs, or lookalike domains (e.g., company-hiring-portal.xyz).',
    'Requesting Aadhaar, PAN, passport scans, bank PINs, or OTPs before formal hiring.',
    'Conducting the entire hiring process solely over WhatsApp or Telegram with urgent payment deadlines.',
  ];

  const bestPractices = [
    'Always locate the company’s official careers portal independently via search and verify the job ID.',
    'Confirm that the recruiter’s email domain exactly matches the official company domain.',
    'Remember: HTTPS (the padlock icon) only encrypts traffic—phishing sites use HTTPS too.',
    'Cross-check unusually high internship stipends against typical industry compensation.',
    'Document screenshots and report suspicious listings on HireShield to warn fellow students.',
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
          Student Protection Handbook
        </span>
        <h1 className="text-3xl font-bold text-white mt-2">Internship & Job Safety Guidelines</h1>
        <p className="text-slate-400 mt-2">
          Learn how to spot common recruitment scam patterns and verify opportunities safely.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-rose-500/30 bg-navy-900/70 p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h2 className="text-lg font-bold text-white">Common Fraud Red Flags</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            {redFlags.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-navy-900/70 p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Verification Best Practices</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            {bestPractices.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
