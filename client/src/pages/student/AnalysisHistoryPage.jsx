import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, History, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import api from '../../api/axios';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

export const AnalysisHistoryPage = () => {
  const [analyses, setAnalyses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search.trim()) params.set('search', search.trim());
      if (riskLevel) params.set('riskLevel', riskLevel);
      const { data } = await api.get(`/analysis/history?${params.toString()}`);
      setAnalyses(data.analyses || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [page, search, riskLevel]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <DashboardLayout
      title="Analysis History"
      subtitle="Review and filter all past opportunity risk assessments."
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by job title or company..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
            />
          </div>
          <select
            value={riskLevel}
            onChange={(e) => {
              setRiskLevel(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          >
            <option value="">All Risk Levels</option>
            <option value="Low Risk">Low Risk</option>
            <option value="Medium Risk">Medium Risk</option>
            <option value="High Risk">High Risk</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading analysis history..." />
        ) : analyses.length === 0 ? (
          <EmptyState
            icon={History}
            title="No analysis history found"
            description="Submit an internship or job posting to generate your first risk report."
            action={
              <Link
                to="/analyze"
                className="inline-block px-4 py-2 rounded-xl bg-teal-500 text-navy-950 font-semibold text-sm"
              >
                Analyze an Opportunity
              </Link>
            }
          />
        ) : (
          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 overflow-hidden divide-y divide-navy-800">
            {analyses.map((a) => (
              <Link
                key={a._id}
                to={`/analysis/${a._id}`}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-navy-800/50 transition"
              >
                <div>
                  <p className="text-sm font-bold text-white">{a.snapshot?.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {a.snapshot?.companyName} • {new Date(a.createdAt).toLocaleString()} •{' '}
                    {a.indicators?.length || 0} warning(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <RiskBadge level={a.riskLevel} score={a.riskScore} />
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-2 rounded-lg border border-navy-700 bg-navy-900 text-slate-300 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-slate-300">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-2 rounded-lg border border-navy-700 bg-navy-900 text-slate-300 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
