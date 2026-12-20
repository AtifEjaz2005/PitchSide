import { useState } from 'react';
import { CheckCircle2, AlertCircle, Shield, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../utils/roles';
import { changePasswordRequest } from '../../services/authService';

const DashboardPage = () => {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    setSaving(true);
    try {
      const res = await changePasswordRequest(pwForm);
      setPwMsg(res.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Unable to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Authenticated Session Active
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Welcome, {user.name}</h1>
          <p className="text-sm text-slate-400">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user.roles?.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300"
            >
              <Shield className="h-3.5 w-3.5" />
              {ROLE_LABELS[role] || role}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          ['Matches', user.statsSummary?.matchesPlayed ?? 0],
          ['Goals', user.statsSummary?.goals ?? 0],
          ['Assists', user.statsSummary?.assists ?? 0],
          ['Yellow Cards', user.statsSummary?.yellowCards ?? 0],
          ['Red Cards', user.statsSummary?.redCards ?? 0],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
            <p className="text-2xl font-bold text-white">{val}</p>
            <p className="text-xs text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 max-w-md">
        <div className="flex items-center gap-2 mb-4">
          <KeyRound className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-white">Change Password</h2>
        </div>

        {pwErr && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/30 p-2.5 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{pwErr}</span>
          </div>
        )}
        {pwMsg && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{pwMsg}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-3">
          <input
            type="password"
            required
            placeholder="Current password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New password (min 6 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
          >
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DashboardPage;
