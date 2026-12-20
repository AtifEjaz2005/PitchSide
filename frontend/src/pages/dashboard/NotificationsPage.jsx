import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, CheckCircle2, MessageSquarePlus } from 'lucide-react';
import {
  getMyNotificationsRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
  submitFeedbackRequest,
} from '../../services/notificationService';
import Spinner from '../../components/common/Spinner';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fbForm, setFbForm] = useState({ subject: '', details: '' });
  const [fbMsg, setFbMsg] = useState('');
  const [fbErr, setFbErr] = useState('');

  const loadNotifications = async () => {
    try {
      const res = await getMyNotificationsRequest();
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkOne = async (id) => {
    await markNotificationReadRequest(id);
    await loadNotifications();
  };

  const handleMarkAll = async () => {
    await markAllNotificationsReadRequest();
    await loadNotifications();
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    setFbMsg('');
    setFbErr('');
    try {
      const res = await submitFeedbackRequest(fbForm);
      setFbMsg(res.message);
      setFbForm({ subject: '', details: '' });
    } catch (err) {
      setFbErr(err.response?.data?.message || 'Failed to submit feedback.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-400" /> Notifications ({unreadCount} unread)
          </h1>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <Spinner label="Loading notifications..." />
        ) : notifications.length === 0 ? (
          <p className="text-sm text-slate-400">You have no notifications yet.</p>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.isRead
                    ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                    : 'border-emerald-500/40 bg-emerald-500/5 text-white'
                }`}
              >
                <div>
                  <p className="text-xs uppercase font-semibold text-emerald-400">{n.type.replace('_', ' ')}</p>
                  <p className="font-semibold text-sm mt-0.5">{n.title}</p>
                  <p className="text-xs text-slate-300 mt-1">{n.message}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.link && (
                    <Link to={n.link} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-white hover:border-emerald-500/50">
                      Open
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkOne(n._id)}
                      className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleFeedback} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4 h-fit">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <MessageSquarePlus className="h-5 w-5 text-emerald-400" /> Send Platform Feedback
        </h2>
        {fbErr && <p className="text-xs text-red-400">{fbErr}</p>}
        {fbMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {fbMsg}
          </div>
        )}
        <input
          type="text"
          required
          minLength={3}
          placeholder="Subject / Issue Title"
          value={fbForm.subject}
          onChange={(e) => setFbForm({ ...fbForm, subject: e.target.value })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <textarea
          rows={4}
          placeholder="Describe your feedback, suggestion, or dispute..."
          value={fbForm.details}
          onChange={(e) => setFbForm({ ...fbForm, details: e.target.value })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        <button type="submit" className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer">
          Submit Feedback
        </button>
      </form>
    </div>
  );
};

export default NotificationsPage;
