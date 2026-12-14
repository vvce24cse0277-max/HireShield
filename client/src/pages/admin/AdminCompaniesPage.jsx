import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const STATUSES = ['Verified', 'Pending', 'Unverified', 'Flagged'];

export const AdminCompaniesPage = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    officialDomain: '',
    officialWebsite: '',
    industry: 'Technology',
    verificationStatus: 'Verified',
    adminNotes: '',
  });

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/companies?limit=50');
      setCompanies(data.companies || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/companies', form);
      showToast('Company added to Trust Database.', 'success');
      setForm({
        name: '',
        officialDomain: '',
        officialWebsite: '',
        industry: 'Technology',
        verificationStatus: 'Verified',
        adminNotes: '',
      });
      loadCompanies();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add company.', 'error');
    }
  };

  const handleStatusChange = async (id, verificationStatus) => {
    try {
      const { data } = await api.put(`/admin/companies/${id}`, { verificationStatus });
      setCompanies((prev) => prev.map((c) => (c._id === id ? data.company : c)));
      showToast(`Company marked ${verificationStatus}.`, 'success');
    } catch {
      showToast('Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/companies/${id}`);
      setCompanies((prev) => prev.filter((c) => c._id !== id));
      showToast('Company record removed.', 'info');
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500';

  return (
    <DashboardLayout
      title="Company Trust Database"
      subtitle="Verify legitimate corporate domains and flag suspicious entities. Companies are never auto-verified."
    >
      <div className="space-y-6">
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-teal-400" /> Add Company Record
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Company Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              placeholder="Official Domain (e.g. infosys.com)"
              value={form.officialDomain}
              onChange={(e) => setForm({ ...form, officialDomain: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              placeholder="Official Website URL"
              value={form.officialWebsite}
              onChange={(e) => setForm({ ...form, officialWebsite: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Industry"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className={inputCls}
            />
            <select
              value={form.verificationStatus}
              onChange={(e) => setForm({ ...form, verificationStatus: e.target.value })}
              className={inputCls}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Admin verification notes"
              value={form.adminNotes}
              onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition"
          >
            Save Company Record
          </button>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading Trust Registry..." />
        ) : (
          <div className="space-y-3">
            {companies.map((c) => (
              <div
                key={c._id}
                className="rounded-2xl border border-navy-700 bg-navy-900/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-teal-400" />
                    <h3 className="text-base font-bold text-white">{c.name}</h3>
                    <span className="text-xs font-mono text-cyan-300">
                      {c.officialDomain || 'No domain'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {c.industry} • {c.adminNotes || 'No review notes'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={c.verificationStatus}
                    onChange={(e) => handleStatusChange(c._id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-navy-950 border border-navy-700 text-xs text-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="p-2 rounded-lg border border-navy-700 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
