import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Flag, Upload } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';

const REASONS = [
  'Registration fee scam',
  'Fake recruiter',
  'Fake company',
  'Suspicious application link',
  'Misleading salary',
  'Personal information misuse',
  'Other',
];

export const SubmitReportPage = () => {
  const { jobId: paramJobId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState(paramJobId || '');
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/jobs?limit=50').then((res) => {
      const list = res.data.jobs || [];
      setJobs(list);
      if (!paramJobId && list.length > 0) setJobId(list[0]._id);
    });
  }, [paramJobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobId) {
      showToast('Please select a listing to report.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('jobId', jobId);
      formData.append('reason', reason);
      formData.append('description', description);
      if (file) formData.append('evidence', file);

      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Report submitted for administrative review!', 'success');
      navigate('/my-reports');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Report Suspicious Opportunity"
      subtitle="Your identity remains confidential on public warnings. Only reviewed findings affect public labels."
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl rounded-2xl border border-navy-700 bg-navy-900/70 p-6 sm:p-8 space-y-5"
      >
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Select Opportunity *
          </label>
          <select
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          >
            <option value="">-- Choose a listing --</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title} — {j.companyName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Report Reason *</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          >
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Detailed Explanation *
          </label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened (e.g., recruiter demanded UPI fee, impersonated an HR manager, sent suspicious link)..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Supporting Evidence (Optional — PNG, JPG, WEBP, PDF up to 5MB)
          </label>
          <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-navy-600 bg-navy-950/70 cursor-pointer hover:border-teal-500/50 transition text-sm text-slate-300">
            <Upload className="w-4 h-4 text-teal-400" />
            <span>{file ? file.name : 'Choose screenshot or PDF document...'}</span>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition disabled:opacity-60"
        >
          <Flag className="w-4 h-4" />
          {submitting ? 'Submitting Report...' : 'Submit Community Report'}
        </button>
      </form>
    </DashboardLayout>
  );
};
