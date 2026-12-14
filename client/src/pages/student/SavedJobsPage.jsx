import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

export const SavedJobsPage = () => {
  const { showToast } = useToast();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/saved-jobs')
      .then((res) => setSavedJobs(res.data.savedJobs || []))
      .finally(() => setLoading(false));
  }, []);

  const removeSaved = async (jobId) => {
    try {
      await api.delete(`/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((item) => item.jobId?._id !== jobId));
      showToast('Bookmark removed.', 'info');
    } catch {
      showToast('Failed to remove bookmark.', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Saved Opportunities"
      subtitle="Quick access to bookmarked internships and job listings."
    >
      {loading ? (
        <LoadingSpinner label="Loading saved jobs..." />
      ) : savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved opportunities"
          description="Bookmark verified or interesting roles from the Opportunity Explorer."
          action={
            <Link
              to="/opportunities"
              className="inline-block px-4 py-2 rounded-xl bg-teal-500 text-navy-950 font-semibold text-sm"
            >
              Explore Opportunities
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {savedJobs.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <RiskBadge
                  level={item.jobId?.latestRiskLevel}
                  score={item.jobId?.latestRiskScore}
                />
                <Link to={`/opportunities/${item.jobId?._id}`}>
                  <h3 className="text-base font-bold text-white hover:text-teal-300 mt-2 truncate">
                    {item.jobId?.title}
                  </h3>
                </Link>
                <p className="text-xs text-cyan-300 mt-0.5">{item.jobId?.companyName}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {item.jobId?.location} • {item.jobId?.jobType}
                </p>
              </div>
              <button
                onClick={() => removeSaved(item.jobId?._id)}
                className="p-2 rounded-lg border border-navy-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition"
                title="Remove bookmark"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
