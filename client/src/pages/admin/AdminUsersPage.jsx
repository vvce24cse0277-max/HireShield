import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminUsersPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 30 });
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleActive = async (user) => {
    try {
      const { data } = await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? data.user : u)));
      showToast(`User ${data.user.isActive ? 'activated' : 'suspended'}.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Users" subtitle="Review registered students and manage account status.">
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-sm text-white focus:outline-none focus:border-teal-500"
          />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading users..." />
        ) : (
          <div className="rounded-2xl border border-navy-700 bg-navy-900/70 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy-950/70 text-xs uppercase text-slate-400 border-b border-navy-800">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">University</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-navy-800/40">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 capitalize">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          u.role === 'admin'
                            ? 'bg-cyan-500/15 text-cyan-300'
                            : 'bg-navy-800 text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">
                      {u.profile?.university || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs font-medium ${
                          u.isActive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => toggleActive(u)}
                        className="px-3 py-1.5 rounded-lg border border-navy-600 text-xs text-slate-200 hover:border-teal-500/50"
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
