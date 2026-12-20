import { useEffect, useState } from 'react';
import { ShieldAlert, Users } from 'lucide-react';
import {
  getAdminEntitiesRequest,
  getAdminOverviewRequest,
  getAdminUsersRequest,
  resolveReportRequest,
  toggleTeamStatusRequest,
  toggleTournamentStatusRequest,
  updateCommentVisibilityRequest,
  updateUserStatusRequest,
} from '../../services/adminService';
import Spinner from '../../components/common/Spinner';

const AdminDashboardPage = () => {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [entities, setEntities] = useState({ teams: [], tournaments: [], comments: [], reports: [] });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ovRes, uRes, eRes] = await Promise.all([
        getAdminOverviewRequest(),
        getAdminUsersRequest(search),
        getAdminEntitiesRequest(),
      ]);
      setOverview(ovRes.data);
      setUsers(uRes.data.users || []);
      setEntities(eRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUser = async (user) => {
    await updateUserStatusRequest(user._id, {
      isSuspended: !user.isSuspended,
      reason: !user.isSuspended ? 'Suspended by administrator' : '',
    });
    await loadAll();
  };

  const handleReportStatus = async (reportId, status) => {
    const resolutionNote = window.prompt('Optional resolution note:') || '';
    await resolveReportRequest(reportId, { status, resolutionNote });
    await loadAll();
  };

  if (loading && !overview) return <Spinner label="Loading Admin Panel..." />;

  const metrics = overview?.metrics || {};

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-emerald-400" /> Admin Control Center
          </h1>
          <p className="text-sm text-slate-400">Moderate content, resolve disputes, and monitor platform activity</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['overview', 'users', 'reports', 'comments', 'entities'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize cursor-pointer ${
                tab === t ? 'bg-emerald-500 text-slate-950' : 'border border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              ['Users', metrics.users],
              ['Suspended', metrics.suspendedUsers],
              ['Teams', metrics.teams],
              ['Tournaments', metrics.tournaments],
              ['Matches', metrics.matches],
              ['Open Reports', metrics.openReports],
              ['Sponsorships', metrics.sponsorships],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-center">
                <p className="text-2xl font-bold text-white">{val ?? 0}</p>
                <p className="text-xs text-slate-400 mt-1">{label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Recent Audit Activity (Bucket Pattern)</h2>
            {overview?.recentLogs?.length === 0 ? (
              <p className="text-sm text-slate-400">No audit logs recorded yet.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {overview.recentLogs.map((log, idx) => (
                  <div key={idx} className="flex flex-wrap justify-between rounded-xl bg-slate-950 px-4 py-2.5">
                    <div>
                      <span className="font-mono text-xs text-emerald-400 mr-2">{log.action}</span>
                      <span className="text-white">{log.summary}</span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {log.actorId?.name || 'System'} • {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAll();
            }}
            className="flex gap-2 max-w-md"
          >
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer">
              Search
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Roles</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 text-white font-medium">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                    <td className="py-3 pr-4 text-xs text-slate-300">{u.roles?.join(', ')}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs font-semibold ${u.isSuspended ? 'text-red-400' : 'text-emerald-400'}`}>
                        {u.isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleToggleUser(u)}
                        className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:border-emerald-500/50 cursor-pointer"
                      >
                        {u.isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {entities.reports.length === 0 ? (
            <p className="text-sm text-slate-400">No reports or feedback submitted yet.</p>
          ) : (
            entities.reports.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <span className="text-xs uppercase font-semibold text-emerald-400">{r.targetType} • {r.status}</span>
                  <h3 className="font-semibold text-white mt-0.5">{r.reason}</h3>
                  {r.description && <p className="text-sm text-slate-300 mt-1">{r.description}</p>}
                  <p className="text-xs text-slate-500 mt-1">By: {r.reporterId?.name} ({r.reporterId?.email})</p>
                </div>
                <div className="flex gap-2 shrink-0 h-fit">
                  <button onClick={() => handleReportStatus(r._id, 'resolved')} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer">
                    Resolve
                  </button>
                  <button onClick={() => handleReportStatus(r._id, 'dismissed')} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 cursor-pointer">
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'comments' && (
        <div className="space-y-3">
          {entities.comments.map((c) => (
            <div key={c._id} className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">{c.userId?.name} • {c.isHidden ? 'HIDDEN' : 'VISIBLE'}</p>
                <p className="text-sm text-white mt-1">{c.content}</p>
              </div>
              <button
                onClick={async () => {
                  await updateCommentVisibilityRequest(c._id, !c.isHidden);
                  await loadAll();
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 cursor-pointer shrink-0"
              >
                {c.isHidden ? 'Restore' : 'Hide'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'entities' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-2">
            <h2 className="font-semibold text-white flex items-center gap-2"><Users className="h-4 w-4 text-emerald-400" /> Teams</h2>
            {entities.teams.map((t) => (
              <div key={t._id} className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-sm">
                <span className="text-white">{t.name} ({t.isActive ? 'Active' : 'Inactive'})</span>
                <button
                  onClick={async () => {
                    await toggleTeamStatusRequest(t._id, !t.isActive);
                    await loadAll();
                  }}
                  className="text-xs text-emerald-400 hover:underline cursor-pointer"
                >
                  {t.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-2">
            <h2 className="font-semibold text-white">Tournaments</h2>
            {entities.tournaments.map((tr) => (
              <div key={tr._id} className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-sm">
                <span className="text-white">{tr.name} ({tr.isActive ? 'Active' : 'Inactive'})</span>
                <button
                  onClick={async () => {
                    await toggleTournamentStatusRequest(tr._id, !tr.isActive);
                    await loadAll();
                  }}
                  className="text-xs text-emerald-400 hover:underline cursor-pointer"
                >
                  {tr.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
