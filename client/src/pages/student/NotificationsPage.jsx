import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';

export const NotificationsPage = () => {
  const { refreshUnreadCount } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=30');
      setNotifications(data.notifications || []);
      await refreshUnreadCount();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    await refreshUnreadCount();
  };

  const markAll = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await refreshUnreadCount();
    showToast('All notifications marked as read.', 'success');
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Security alerts, report updates, and analysis notices."
      actions={
        notifications.some((n) => !n.isRead) && (
          <button
            onClick={markAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-navy-600 bg-navy-900 text-xs font-medium text-teal-300 hover:border-teal-500/50"
          >
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Important security alerts and report status updates will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                n.isRead
                  ? 'border-navy-800 bg-navy-900/40'
                  : 'border-teal-500/40 bg-navy-900/90'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-teal-400" />}
                  <h3 className="text-sm font-semibold text-white">{n.title}</h3>
                </div>
                <p className="text-xs text-slate-300 mt-1">{n.message}</p>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.relatedLink && (
                  <Link
                    to={n.relatedLink}
                    className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-xs text-teal-300"
                  >
                    Open
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="px-3 py-1.5 rounded-lg border border-navy-700 text-xs text-slate-300 hover:text-white"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
