import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';

const PRESETS = {
  scam: {
    title: 'Full Stack Developer Intern - Immediate Joining',
    companyName: 'Apex Global Talent Hub',
    jobType: 'internship',
    location: 'Remote',
    workMode: 'remote',
    salary: 'Rs. 1,40,000/month stipend',
    recruiterName: 'Vikram HR',
    recruiterEmail: 'apex.careers@gmail.com',
    applicationUrl: 'http://bit.ly/apex-intern-apply',
    hasFee: true,
    feeAmount: '1200',
    feeDetails: 'Refundable registration and kit fee Rs. 1200',
    description:
      'Direct joining with 100% placement guarantee! Pay Rs. 1200 registration fee urgently within 24 hours to lock your slot. Send Aadhaar and PAN card scan via WhatsApp only.',
    additionalDetails: 'Contact Telegram HR after UPI payment.',
  },
  legit: {
    title: 'Software Engineer Intern (Web Platform)',
    companyName: 'Zoho Corporation',
    jobType: 'internship',
    location: 'Chennai',
    workMode: 'onsite',
    salary: 'Rs. 25,000/month stipend',
    recruiterName: 'University Relations',
    recruiterEmail: 'campus@zohocorp.com',
    applicationUrl: 'https://careers.zohocorp.com/internships',
    hasFee: false,
    feeAmount: '',
    feeDetails: '',
    description:
      '6-month engineering internship covering React, Node.js, and database systems. Candidates undergo an online programming round followed by technical and HR interviews. Zero fees at any stage.',
    additionalDetails: 'Official campus hiring drive.',
  },
};

export const AnalyzeJobPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: '',
    companyName: '',
    jobType: 'internship',
    location: 'Remote',
    workMode: 'remote',
    salary: '',
    recruiterName: '',
    recruiterEmail: '',
    applicationUrl: '',
    applicationDeadline: '',
    hasFee: false,
    feeAmount: '',
    feeDetails: '',
    description: '',
    additionalDetails: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const applyPreset = (key) => {
    setForm((prev) => ({ ...prev, ...PRESETS[key] }));
    showToast('Sample preset loaded into form.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        companyName: form.companyName,
        jobType: form.jobType,
        location: form.location,
        workMode: form.workMode,
        salary: form.salary,
        recruiterName: form.recruiterName,
        recruiterEmail: form.recruiterEmail,
        applicationUrl: form.applicationUrl,
        applicationDeadline: form.applicationDeadline || undefined,
        registrationFee: {
          hasFee: form.hasFee,
          amount: form.hasFee ? Number(form.feeAmount || 0) : 0,
          details: form.feeDetails,
        },
        description: form.description,
        additionalDetails: form.additionalDetails,
      };

      const { data } = await api.post('/analysis/analyze', payload);
      showToast('Risk assessment complete!', 'success');
      navigate(`/analysis/${data.analysis._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to analyze opportunity.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500';

  return (
    <DashboardLayout
      title="Analyze Job or Internship"
      subtitle="Submit opportunity details for multi-layer heuristic evaluation, URL/email checks, and duplicate matching."
      actions={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => applyPreset('scam')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-medium hover:bg-rose-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" /> Load Suspicious Sample
          </button>
          <button
            type="button"
            onClick={() => applyPreset('legit')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-medium hover:bg-emerald-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" /> Load Verified Sample
          </button>
        </div>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6 sm:p-8 space-y-6"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Job Title *</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Software Engineer Intern"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name *</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="e.g. Zoho Corporation"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Job Type</label>
            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className={inputCls}
            >
              <option value="internship">Internship</option>
              <option value="full-time">Full-Time</option>
              <option value="part-time">Part-Time</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Work Mode</label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className={inputCls}
            >
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Bengaluru / Remote"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Salary or Stipend
            </label>
            <input
              type="text"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              placeholder="e.g. Rs. 20,000/month"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Application Deadline
            </label>
            <input
              type="date"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Recruiter Name
            </label>
            <input
              type="text"
              value={form.recruiterName}
              onChange={(e) => setForm({ ...form, recruiterName: e.target.value })}
              placeholder="Recruiter or HR name"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Recruiter Email
            </label>
            <input
              type="email"
              value={form.recruiterEmail}
              onChange={(e) => setForm({ ...form, recruiterEmail: e.target.value })}
              placeholder="hr@company.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Application URL
            </label>
            <input
              type="text"
              value={form.applicationUrl}
              onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
              placeholder="https://careers.company.com/..."
              className={inputCls}
            />
          </div>
        </div>

        {/* Registration Fee Toggle */}
        <div className="p-4 rounded-xl border border-navy-700 bg-navy-950/60 space-y-3">
          <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasFee}
              onChange={(e) => setForm({ ...form, hasFee: e.target.checked })}
              className="w-4 h-4 accent-teal-500"
            />
            <span>Does the recruiter demand a registration, training, or deposit fee?</span>
          </label>
          {form.hasFee && (
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <input
                type="number"
                min="0"
                value={form.feeAmount}
                onChange={(e) => setForm({ ...form, feeAmount: e.target.value })}
                placeholder="Fee amount (e.g. 1500)"
                className={inputCls}
              />
              <input
                type="text"
                value={form.feeDetails}
                onChange={(e) => setForm({ ...form, feeDetails: e.target.value })}
                placeholder="Fee reason (e.g. security deposit)"
                className={inputCls}
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Job Description / Message Text *
          </label>
          <textarea
            required
            minLength={20}
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Paste the full job posting, WhatsApp/Telegram message, or email content (minimum 20 characters)..."
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Additional Details (Optional)
          </label>
          <textarea
            rows={2}
            value={form.additionalDetails}
            onChange={(e) => setForm({ ...form, additionalDetails: e.target.value })}
            placeholder="Any extra context such as communication channel or payment requests..."
            className={inputCls}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-navy-950 font-bold text-sm transition disabled:opacity-60 shadow-lg shadow-teal-500/20"
          >
            <ShieldCheck className="w-5 h-5" />
            {submitting ? 'Running Risk Engine...' : 'Run Risk Assessment'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
};
