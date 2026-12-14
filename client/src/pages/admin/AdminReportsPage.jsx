import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const REPORT_STATUSES = ['Pending', 'Under Review', 'Confirmed Fraudulent', 'Resolved', 'Rejected'];

export const AdminReportsPage = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [remarksMap, setRemarksMap] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const { data } = await api.get(`/admin/reports${qs}`);
      setReports(data.reports || []);
      const initial = {};
      (data.reports || []).forEach((r) => {
        initial[r._id] = r.adminRemarks || '';
      });
      setRemarksMap(initial);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [statusFilter]);

  const handleReview = async (reportId, status) => {
    try {
      const adminRemarks = remarksMap[reportId] || '';
      await api.put(`/admin/reports/${reportId}`, {
        status,
        adminRemarks,
        markJobConfirmedFraud: status === 'Confirmed Fraudulent',
      });
      showToast(`Report updated to "${status}".`, 'success');
      loadReports();
    } catch (err) {
      showToast(err.response?.data?.message || 'Review update failed.', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Review Community Reports"
      subtitle="Investigate student complaints, review evidence, and validate fraudulent findings."
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-navy-900 border border-navy-700 text-xs text-white"
        >
          <option value="">All Statuses</option>
          {REPORT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading reports..." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {r.jobId?.title || 'Deleted Job'} — {r.jobId?.companyName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Reason: <span className="text-amber-300">{r.reason}</span> • Reported by{' '}
                    {r.userId?.name} ({r.userId?.email}) •{' '}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-navy-800 border border-navy-600 text-xs text-teal-300">
                  {r.status}
                </span>
              </div>

              <p className="text-sm text-slate-300">{r.description}</p>

              {r.evidence?.originalName && (
                <p className="text-xs text-cyan-300">
                  Attached Evidence: {r.evidence.originalName} ({Math.round((r.evidence.size || 0) / 1024)} KB)
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={remarksMap[r._id] ?? ''}
                  onChange={(e) =>
                    setRemarksMap((prev) => ({ ...prev, [r._id]: e.target.value }))
                  }
                  placeholder="Administrative remarks..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white focus:outline-none focus:border-teal-500"
                />
                <div className="flex flex-wrap gap-2">
                  {['Under Review', 'Confirmed Fraudulent', 'Resolved', 'Rejected'].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleReview(r._id, st)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition ${
                        st === 'Confirmed Fraudulent'
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : st === 'Resolved'
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'border border-navy-600 bg-navy-950 text-slate-200 hover:border-teal-500/50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
