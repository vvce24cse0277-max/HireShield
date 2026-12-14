import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Activity,
  Bookmark,
  Flag,
  Bell,
  PlusCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import api from '../../api/axios';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const StudentDashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalAnalyses: 0, lowRisk: 0, mediumRisk: 0, highRisk: 0 });
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [reports, setReports] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/analysis/stats'),
      api.get('/saved-jobs'),
      api.get('/reports/my-reports?limit=5'),
      api.get('/notifications?limit=5'),
    ])
      .then(([statsRes, savedRes, reportsRes, notifRes]) => {
        setStats(statsRes.data.stats || {});
        setRecentAnalyses(statsRes.data.recentAnalyses || []);
        setSavedJobs(savedRes.data.savedJobs || []);
        setReports(reportsRes.data.reports || []);
        setNotifications(notifRes.data.notifications || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Student Dashboard">
        <LoadingSpinner label="Loading your protection overview..." />
      </DashboardLayout>
    );
  }

  const pieData = [
    { name: 'Low Risk', value: stats.lowRisk, color: '#10b981' },
    { name: 'Medium Risk', value: stats.mediumRisk, color: '#f59e0b' },
    { name: 'High Risk', value: stats.highRisk, color: '#f43f5e' },
  ].filter((d) => d.value > 0);

  const barData = [
    { category: 'Low Risk', count: stats.lowRisk },
    { category: 'Medium Risk', count: stats.mediumRisk },
    { category: 'High Risk', count: stats.highRisk },
  ];

  const cards = [
    { label: 'Total Analyzed', value: stats.totalAnalyses, icon: Activity, color: 'text-cyan-400' },
    { label: 'Low Risk', value: stats.lowRisk, icon: ShieldCheck, color: 'text-emerald-400' },
    { label: 'Medium Risk', value: stats.mediumRisk, icon: ShieldQuestion, color: 'text-amber-400' },
    { label: 'High Risk', value: stats.highRisk, icon: ShieldAlert, color: 'text-rose-400' },
  ];

  return (
    <DashboardLayout
      title="Student Protection Dashboard"
      subtitle="Track your analyzed opportunities, bookmarks, reports, and security alerts."
      actions={
        <Link
          to="/analyze"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition"
        >
          <PlusCircle className="w-4 h-4" /> Analyze Opportunity
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">{c.label}</span>
                  <Icon className={`w-4 h-4 ${c.color}`} />
                </div>
                <p className="text-3xl font-bold font-mono text-white mt-2">{c.value}</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white mb-4">Risk Category Breakdown</h2>
            {pieData.length === 0 ? (
              <p className="text-sm text-slate-400 py-14 text-center">
                Analyze an opportunity to visualize your risk breakdown.
              </p>
            ) : (
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#071024',
                        borderColor: '#1d3466',
                        borderRadius: '10px',
                        color: '#f1f5f9',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white mb-4">Evaluations by Severity</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#13244b" />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071024',
                      borderColor: '#1d3466',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                    }}
                  />
                  <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Analyses & Saved / Reports */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Recent Analyses</h2>
              <Link to="/history" className="text-xs text-teal-400 hover:underline">
                View All
              </Link>
            </div>
            {recentAnalyses.length === 0 ? (
              <p className="text-sm text-slate-400">No analyses yet.</p>
            ) : (
              <div className="space-y-3">
                {recentAnalyses.map((item) => (
                  <Link
                    key={item._id}
                    to={`/analysis/${item._id}`}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-navy-800 bg-navy-950/70 hover:border-teal-500/40 transition gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {item.snapshot?.title}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {item.snapshot?.companyName}
                      </p>
                    </div>
                    <RiskBadge level={item.riskLevel} score={item.riskScore} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-teal-400" /> Saved Opportunities ({savedJobs.length})
                </h2>
                <Link to="/saved" className="text-xs text-teal-400 hover:underline">
                  Manage
                </Link>
              </div>
              {savedJobs.length === 0 ? (
                <p className="text-sm text-slate-400">No bookmarked opportunities yet.</p>
              ) : (
                <div className="space-y-2">
                  {savedJobs.slice(0, 3).map((s) => (
                    <Link
                      key={s._id}
                      to={`/opportunities/${s.jobId?._id}`}
                      className="block p-3 rounded-xl bg-navy-950/70 border border-navy-800 hover:border-teal-500/40 text-sm"
                    >
                      <p className="font-medium text-white truncate">{s.jobId?.title}</p>
                      <p className="text-xs text-slate-400">{s.jobId?.companyName}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Flag className="w-4 h-4 text-amber-400" /> Recent Reports ({reports.length})
                </h2>
                <Link to="/my-reports" className="text-xs text-teal-400 hover:underline">
                  View All
                </Link>
              </div>
              {reports.length === 0 ? (
                <p className="text-sm text-slate-400">No reports submitted.</p>
              ) : (
                <div className="space-y-2">
                  {reports.slice(0, 3).map((r) => (
                    <div
                      key={r._id}
                      className="flex items-center justify-between p-3 rounded-xl bg-navy-950/70 border border-navy-800 text-xs"
                    >
                      <span className="text-slate-200 truncate">{r.jobId?.title || r.reason}</span>
                      <span className="px-2 py-0.5 rounded-full bg-navy-800 text-teal-300 shrink-0">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cyan-400" /> Latest Alerts
                </h2>
                <Link to="/notifications" className="text-xs text-teal-400 hover:underline">
                  All Alerts
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-400">No notifications.</p>
              ) : (
                <div className="space-y-2">
                  {notifications.slice(0, 2).map((n) => (
                    <div key={n._id} className="p-3 rounded-xl bg-navy-950/70 border border-navy-800">
                      <p className="text-xs font-semibold text-white">{n.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
