import { useEffect, useState } from 'react';
import {
  Users,
  Briefcase,
  Activity,
  ShieldCheck,
  ShieldQuestion,
  ShieldAlert,
  FileWarning,
  Clock,
  AlertOctagon,
  Building2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import api from '../../api/axios';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const PIE_COLORS = ['#10b981', '#f59e0b', '#f43f5e'];

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Admin Security Overview">
        <LoadingSpinner label="Aggregating live MongoDB metrics..." />
      </DashboardLayout>
    );
  }

  const s = data?.stats || {};
  const charts = data?.charts || {};

  const statCards = [
    { label: 'Registered Students', value: s.totalStudents, icon: Users, color: 'text-cyan-400' },
    { label: 'Job Opportunities', value: s.totalJobs, icon: Briefcase, color: 'text-teal-400' },
    { label: 'Total Analyses', value: s.totalAnalyses, icon: Activity, color: 'text-indigo-400' },
    { label: 'Low Risk', value: s.lowRiskCount, icon: ShieldCheck, color: 'text-emerald-400' },
    { label: 'Medium Risk', value: s.mediumRiskCount, icon: ShieldQuestion, color: 'text-amber-400' },
    { label: 'High Risk', value: s.highRiskCount, icon: ShieldAlert, color: 'text-rose-400' },
    { label: 'Total Reports', value: s.totalReports, icon: FileWarning, color: 'text-amber-300' },
    { label: 'Pending Reports', value: s.pendingReports, icon: Clock, color: 'text-orange-400' },
    {
      label: 'Confirmed Fraudulent',
      value: s.confirmedFraudListings,
      icon: AlertOctagon,
      color: 'text-rose-500',
    },
    { label: 'Verified Companies', value: s.verifiedCompanies, icon: Building2, color: 'text-emerald-300' },
  ];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Live platform telemetry, community reporting trends, and fraud-review queues from MongoDB."
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
          {statCards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{c.label}</span>
                  <Icon className={`w-4 h-4 ${c.color}`} />
                </div>
                <p className="text-2xl font-bold font-mono text-white mt-2">{c.value ?? 0}</p>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white mb-4">Risk Category Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.riskDistribution || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {(charts.riskDistribution || []).map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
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
          </div>

          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white mb-4">
              Monthly Analysis & Reporting Activity
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyActivity || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#13244b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071024',
                      borderColor: '#1d3466',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="analyses"
                    stroke="#14b8a6"
                    fill="#14b8a6"
                    fillOpacity={0.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="reports"
                    stroke="#f43f5e"
                    fill="#f43f5e"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
          <h2 className="text-base font-bold text-white mb-4">Community Report Reasons</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.reportReasons || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13244b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071024',
                    borderColor: '#1d3466',
                    borderRadius: '10px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
