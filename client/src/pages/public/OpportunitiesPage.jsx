import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  AlertOctagon,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

export const OpportunitiesPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    jobType: '',
    location: '',
    riskLevel: '',
    sort: 'recent',
    page: 1,
  });

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params.set(k, v);
      });
      params.set('limit', '9');
      const { data } = await api.get(`/jobs?${params.toString()}`);
      setJobs(data.jobs || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      showToast('Failed to load opportunities.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const toggleSave = async (job) => {
    if (!isAuthenticated) {
      showToast('Please log in to bookmark opportunities.', 'info');
      return;
    }
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        showToast('Removed from saved jobs.', 'info');
      } else {
        await api.post(`/saved-jobs/${job._id}`);
        showToast('Opportunity saved!', 'success');
      }
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? { ...j, isSaved: !j.isSaved } : j))
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Opportunity Explorer</h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse evaluated internships and job postings, filter by risk category, and view reviewed warnings.
          </p>
        </div>
        <Link
          to="/analyze"
          className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition text-center"
        >
          + Submit & Analyze New
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search job title or company..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />
        </div>

        <select
          value={filters.jobType}
          onChange={(e) => setFilters({ ...filters, jobType: e.target.value, page: 1 })}
          className="px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-slate-100 focus:outline-none focus:border-teal-500"
        >
          <option value="">All Job Types</option>
          <option value="internship">Internship</option>
          <option value="full-time">Full-Time</option>
          <option value="part-time">Part-Time</option>
        </select>

        <select
          value={filters.riskLevel}
          onChange={(e) => setFilters({ ...filters, riskLevel: e.target.value, page: 1 })}
          className="px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-slate-100 focus:outline-none focus:border-teal-500"
        >
          <option value="">All Risk Levels</option>
          <option value="Low Risk">Low Risk (0–29)</option>
          <option value="Medium Risk">Medium Risk (30–59)</option>
          <option value="High Risk">High Risk (60–100)</option>
        </select>

        <input
          type="text"
          placeholder="Filter by location..."
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value, page: 1 })}
          className="px-3 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Searching opportunities..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching opportunities found"
          description="Try clearing your search filters or submit a new opportunity to evaluate."
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-5 flex flex-col justify-between hover:border-teal-500/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <RiskBadge level={job.latestRiskLevel} score={job.latestRiskScore} />
                    <button
                      onClick={() => toggleSave(job)}
                      className="p-1.5 rounded-lg border border-navy-700 bg-navy-950 text-slate-400 hover:text-teal-400 transition"
                      title={job.isSaved ? 'Remove bookmark' : 'Save opportunity'}
                    >
                      {job.isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-teal-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <Link to={`/opportunities/${job._id}`} className="group">
                    <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition line-clamp-2">
                      {job.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-cyan-300 font-medium mt-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    {job.companyName}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-navy-800 capitalize">
                      <Briefcase className="w-3 h-3" /> {job.jobType}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-navy-800">
                      <MapPin className="w-3 h-3" /> {job.location}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-3 line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>

                  {(job.confirmedFraud || job.reviewedReportCount > 0) && (
                    <div className="mt-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                      <AlertOctagon className="w-4 h-4 shrink-0" />
                      <span>
                        {job.confirmedFraud
                          ? 'Confirmed Fraudulent (Admin Reviewed)'
                          : `${job.reviewedReportCount} Reviewed Community Warning(s)`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-navy-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {job.salary || 'Compensation unspecified'}
                  </span>
                  <Link
                    to={`/opportunities/${job._id}`}
                    className="font-semibold text-teal-400 hover:text-teal-300"
                  >
                    Inspect Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                className="p-2 rounded-lg border border-navy-700 bg-navy-900 text-slate-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-300">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} results)
              </span>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                className="p-2 rounded-lg border border-navy-700 bg-navy-900 text-slate-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
