import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Briefcase,
  Mail,
  Globe,
  Bookmark,
  BookmarkCheck,
  Flag,
  ShieldCheck,
  Trash2,
  AlertOctagon,
  ArrowLeft,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmModal } from '../../components/ConfirmModal';

export const OpportunityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then((res) => setData(res.data))
      .catch(() => showToast('Failed to load opportunity details.', 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) return <LoadingSpinner label="Loading opportunity..." />;
  if (!data?.job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-400">
        Opportunity not found.
      </div>
    );
  }

  const { job, latestAnalysis, communityWarnings } = data;
  const isOwner = user && String(job.submittedBy?._id || job.submittedBy) === String(user._id);

  const toggleSave = async () => {
    if (!isAuthenticated) {
      showToast('Log in to save opportunities.', 'info');
      return;
    }
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        showToast('Removed from saved jobs.', 'info');
      } else {
        await api.post(`/saved-jobs/${job._id}`);
        showToast('Saved to bookmarks!', 'success');
      }
      setData((prev) => ({ ...prev, job: { ...prev.job, isSaved: !prev.job.isSaved } }));
    } catch {
      showToast('Failed to update bookmark.', 'error');
    }
  };

  const handleRunAnalysis = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/analysis/analyze', { jobId: job._id });
      navigate(`/analysis/${res.data.analysis._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Analysis failed.', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/jobs/${job._id}`);
      showToast('Opportunity deleted.', 'success');
      navigate('/opportunities');
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/opportunities"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-teal-300"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explorer
      </Link>

      {/* Main Header Card */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/80 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <RiskBadge level={job.latestRiskLevel} score={job.latestRiskScore} size="lg" />
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-navy-800 border border-navy-600 text-slate-300">
                Status: {job.moderationStatus}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{job.title}</h1>
            <p className="text-base text-cyan-300 font-medium mt-1.5 flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {job.companyName}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleRunAnalysis}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition"
            >
              <ShieldCheck className="w-4 h-4" />
              {latestAnalysis ? 'Re-Analyze Risk' : 'Run Risk Analysis'}
            </button>
            <button
              onClick={toggleSave}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-navy-600 bg-navy-950 hover:border-teal-500/50 text-sm text-slate-200 transition"
            >
              {job.isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-teal-400" /> Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" /> Save
                </>
              )}
            </button>
            {isAuthenticated && (
              <Link
                to={`/reports/new/${job._id}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-sm transition"
              >
                <Flag className="w-4 h-4" /> Report
              </Link>
            )}
            {(isOwner || isAdmin) && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-sm transition"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-navy-800 text-sm">
          <div className="flex items-center gap-2 text-slate-300">
            <Briefcase className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="capitalize">
              {job.jobType} • {job.workMode}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <Mail className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="truncate">{job.recruiterEmail || 'No email listed'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <Globe className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="truncate font-mono text-xs">
              {job.applicationUrl || 'No URL listed'}
            </span>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6 pt-6 border-t border-navy-800 space-y-4">
          <h2 className="text-base font-semibold text-white">Opportunity Description</h2>
          <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
            {job.description}
          </p>
          {job.registrationFee?.hasFee && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200">
              <strong>Disclosed Registration Fee:</strong>{' '}
              {job.registrationFee.amount ? `Rs. ${job.registrationFee.amount}` : 'Yes'} —{' '}
              {job.registrationFee.details}
            </div>
          )}
          {latestAnalysis && (
            <div className="pt-2">
              <Link
                to={`/analysis/${latestAnalysis._id}`}
                className="text-sm font-semibold text-teal-400 hover:underline"
              >
                View Full Explainable Risk Assessment Report →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Reviewed Community Warnings (Reporter identities never exposed) */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-amber-400" />
            Reviewed Community Warnings ({communityWarnings?.reviewedCount || 0})
          </h2>
          {communityWarnings?.pendingOrActiveCount > 0 && (
            <span className="text-xs text-slate-400">
              + {communityWarnings.pendingOrActiveCount} pending review
            </span>
          )}
        </div>

        {!communityWarnings?.reviewedFindings?.length ? (
          <p className="text-sm text-slate-400">
            No confirmed administrative warnings have been issued for this listing yet.
          </p>
        ) : (
          <div className="space-y-3">
            {communityWarnings.reviewedFindings.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-rose-300">{item.reason}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200">
                    {item.status}
                  </span>
                </div>
                {item.adminRemarks && (
                  <p className="text-slate-300 mt-1.5">{item.adminRemarks}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Opportunity?"
        message="This will permanently delete this submission along with its associated analyses, bookmarks, and reports."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
