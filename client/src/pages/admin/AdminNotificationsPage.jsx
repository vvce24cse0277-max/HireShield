import { useState } from 'react';
import { Send } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';

export const AdminNotificationsPage = () => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('security');
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/admin/notifications', { title, message, type });
      showToast(data.message || 'Broadcast sent!', 'success');
      setTitle('');
      setMessage('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send notification.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout
      title="Notification Broadcast"
      subtitle="Send platform-wide security advisories to all active student accounts."
    >
      <form
        onSubmit={handleSend}
        className="max-w-2xl rounded-2xl border border-navy-700 bg-navy-900/70 p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Alert Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white"
          >
            <option value="security">Security Advisory</option>
            <option value="warning">Fraud Trend Warning</option>
            <option value="info">Platform Announcement</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Title *</label>
          <input
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Beware of Fake Placement Fee Requests on Telegram"
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Message *</label>
          <textarea
            required
            minLength={5}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write clear guidance for students..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {sending ? 'Sending...' : 'Broadcast to All Students'}
        </button>
      </form>
    </DashboardLayout>
  );
};
