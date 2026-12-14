import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const MOD_STATUSES = ['Pending', 'Approved', 'Flagged', 'Confirmed Fraudulent', 'Removed'];

export const AdminJobsPage = ({ flaggedOnly = false }) => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 40 });
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/jobs?${params.toString()}`);
      const list = data.jobs || [];
      setJobs(
        flaggedOnly
          ? list.filter(
              (j) =>
                ['Flagged', 'Confirmed Fraudulent'].includes(j.moderationStatus) ||
                j.latestRiskLevel === 'High Risk'
            )
          : list
      );
    } finally {
      setLoading(false);
    }
  }, [search, flaggedOnly]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const updateStatus = async (jobId, moderationStatus) => {
    try {
      const { data } = await api.put(`/admin/jobs/${jobId}/status`, { moderationStatus });
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, ...data.job } : j)));
      showToast(`Listing status updated to ${moderationStatus}.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  return (
    <DashboardLayout
      title={flaggedOnly ? 'Flagged & High-Risk Opportunities' : 'Manage Job Listings'}
      subtitle={
        flaggedOnly
          ? 'Investigate high-risk and flagged opportunities requiring moderation.'
          : 'Moderate student-submitted opportunities across the platform.'
      }
    >
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title, company, or email..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading opportunities..." />
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={job.latestRiskLevel} score={job.latestRiskScore} />
                    <Link
                      to={`/opportunities/${job._id}`}
                      className="text-base font-bold text-white hover:text-teal-300"
                    >
                      {job.title}
                    </Link>
                  </div>
                  <p className="text-xs text-slate-400">
                    {job.companyName} • Email: {job.recruiterEmail || 'N/A'} • Submitted by{' '}
                    {job.submittedBy?.name || 'User'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={job.moderationStatus}
                    onChange={(e) => updateStatus(job._id, e.target.value)}
                    className="px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white focus:outline-none focus:border-teal-500"
                  >
                    {MOD_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
