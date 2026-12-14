import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileWarning } from 'lucide-react';
import api from '../../api/axios';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

export const MyReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reports/my-reports')
      .then((res) => setReports(res.data.reports || []))
      .finally(() => setLoading(false));
  }, []);

  const badgeStyle = (status) => {
    if (status === 'Confirmed Fraudulent') return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    if (status === 'Resolved') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (status === 'Rejected') return 'bg-slate-700/40 text-slate-300 border-slate-600/40';
    return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  };

  return (
    <DashboardLayout
      title="My Submitted Reports"
      subtitle="Track administrative investigation progress on your suspicious listing reports."
      actions={
        <Link
          to="/reports/new"
          className="px-4 py-2 rounded-xl bg-teal-500 text-navy-950 font-semibold text-sm"
        >
          + New Report
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your reports..." />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileWarning}
          title="No reports submitted"
          description="If you encounter a scam listing, report it to help protect fellow students."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {r.jobId?.title || 'Deleted Listing'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {r.jobId?.companyName} • Reason: {r.reason} •{' '}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full border text-xs font-medium ${badgeStyle(r.status)}`}>
                  {r.status}
                </span>
              </div>
              <p className="text-sm text-slate-300">{r.description}</p>
              {r.adminRemarks && (
                <div className="p-3 rounded-xl bg-navy-950/80 border border-navy-800 text-xs text-cyan-200">
                  <strong>Admin Remarks:</strong> {r.adminRemarks}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
