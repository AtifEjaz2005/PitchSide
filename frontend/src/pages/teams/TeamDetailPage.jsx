import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Camera, Shield, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PLAYER_POSITIONS } from '../../utils/roles';
import { resolveMediaUrl } from '../../utils/media';
import {
  getTeamByIdRequest,
  invitePlayerRequest,
  joinTeamRequest,
  removeRosterMemberRequest,
  respondInvitationRequest,
  updateRosterMemberRequest,
  updateTeamRequest,
  uploadTeamLogoRequest,
} from '../../services/teamService';
import Spinner from '../../components/common/Spinner';

const TeamDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, hasRole } = useAuth();
  const [team, setTeam] = useState(null);
  const [tournamentHistory, setTournamentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', shortCode: '', city: '', description: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadTeam = async () => {
    try {
      const res = await getTeamByIdRequest(id);
      const t = res.data.team;
      setTeam(t);
      setTournamentHistory(res.data.tournamentHistory || []);
      setEditForm({
        name: t.name,
        shortCode: t.shortCode || '',
        city: t.city || '',
        description: t.description || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Team not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [id]);

  if (loading) return <Spinner label="Loading team details..." />;
  if (!team) return <div className="p-10 text-center text-red-300">{error || 'Team not found'}</div>;

  const isManager =
    isAuthenticated &&
    (team.managerId?._id === user?.id || hasRole('admin'));
  const isMember =
    isAuthenticated && team.roster?.some((m) => m.playerId?._id === user?.id);
  const pendingJoinRequests =
    team.invitations?.filter((i) => i.type === 'join_request' && i.status === 'pending') || [];

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await updateTeamRequest(id, editForm);
      setEditMode(false);
      await loadTeam();
      setMsg('Team information updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      await uploadTeamLogoRequest(id, file);
      await loadTeam();
      setMsg('Team logo uploaded!');
    } catch (err) {
      setError(err.response?.data?.message || 'Logo upload failed.');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await invitePlayerRequest(id, inviteEmail);
      setTeam(res.data.team);
      setInviteEmail('');
      setMsg('Invitation sent!');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send invitation.');
    }
  };

  const handleJoinRequest = async () => {
    setError('');
    setMsg('');
    try {
      const res = await joinTeamRequest(id);
      setTeam(res.data.team);
      setMsg('Join request sent to the team manager.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not request to join.');
    }
  };

  const handleRequestDecision = async (invId, decision) => {
    try {
      const res = await respondInvitationRequest(id, invId, decision);
      setTeam(res.data.team);
      setMsg(`Request ${decision}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleMemberChange = async (memberId, updates) => {
    try {
      const res = await updateRosterMemberRequest(id, memberId, updates);
      setTeam(res.data.team);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update member.');
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const res = await removeRosterMemberRequest(id, memberId);
      setTeam(res.data.team);
      setMsg('Player removed from roster.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove member.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <Link to="/teams" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Teams
      </Link>

      {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
      {msg && <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">{msg}</div>}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col sm:flex-row justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
            {team.logoUrl ? (
              <img src={resolveMediaUrl(team.logoUrl)} alt={team.name} className="h-full w-full object-cover" />
            ) : (
              <Shield className="h-9 w-9 text-emerald-400" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{team.name}</h1>
            <p className="text-xs text-slate-400 mt-1">
              {team.shortCode} {team.city ? `• ${team.city}` : ''} • Manager: {team.managerId?.name}
            </p>
            <p className="mt-2 text-sm text-slate-300">{team.description || 'No description added yet.'}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-2">
          {isAuthenticated && !isMember && !isManager && (
            <button
              onClick={handleJoinRequest}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              Request to Join
            </button>
          )}
          {isManager && (
            <>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/60 cursor-pointer">
                <Camera className="h-4 w-4 text-emerald-400" /> Upload Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              <button
                onClick={() => setEditMode((p) => !p)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/60 cursor-pointer"
              >
                {editMode ? 'Close Edit' : 'Edit Team'}
              </button>
            </>
          )}
        </div>
      </div>

      {editMode && isManager && (
        <form onSubmit={handleSaveEdit} className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              maxLength={5}
              value={editForm.shortCode}
              onChange={(e) => setEditForm({ ...editForm, shortCode: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={editForm.city}
              onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <textarea
            rows={2}
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer">
            Save Changes
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {[
          ['Played', team.statsSummary?.matchesPlayed ?? 0],
          ['Wins', team.statsSummary?.wins ?? 0],
          ['Draws', team.statsSummary?.draws ?? 0],
          ['Losses', team.statsSummary?.losses ?? 0],
          ['Goals For', team.statsSummary?.goalsFor ?? 0],
          ['Points', team.statsSummary?.points ?? 0],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-center">
            <p className="text-xl font-bold text-white">{val}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {isManager && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleInvite} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-emerald-400" /> Invite Player by Email
            </h2>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="player@example.com"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer">
                Invite
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="font-semibold text-white mb-3">Pending Join Requests ({pendingJoinRequests.length})</h2>
            {pendingJoinRequests.length === 0 ? (
              <p className="text-xs text-slate-400">No pending join requests.</p>
            ) : (
              <div className="space-y-2">
                {pendingJoinRequests.map((reqItem) => (
                  <div key={reqItem._id} className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-sm">
                    <span className="text-white">{reqItem.userId?.name || 'Player'}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRequestDecision(reqItem._id, 'accepted')}
                        className="rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-slate-950 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRequestDecision(reqItem._id, 'rejected')}
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Team Roster ({team.roster?.length ?? 0})</h2>
        {team.roster?.length === 0 ? (
          <p className="text-sm text-slate-400">No players on the roster yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-2.5 pr-4">Player</th>
                  <th className="py-2.5 pr-4">Team Role</th>
                  <th className="py-2.5 pr-4">Position</th>
                  <th className="py-2.5 pr-4">Jersey #</th>
                  {isManager && <th className="py-2.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {team.roster.map((m) => (
                  <tr key={m.playerId?._id}>
                    <td className="py-3 pr-4">
                      <Link to={`/players/${m.playerId?._id}`} className="font-medium text-white hover:text-emerald-400">
                        {m.playerId?.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      {isManager ? (
                        <select
                          value={m.teamRole}
                          onChange={(e) => handleMemberChange(m.playerId._id, { teamRole: e.target.value })}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                        >
                          <option value="player">Player</option>
                          <option value="vice_captain">Vice Captain</option>
                          <option value="captain">Captain</option>
                          <option value="manager">Manager</option>
                        </select>
                      ) : (
                        <span className="capitalize text-slate-300">{m.teamRole.replace('_', ' ')}</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {isManager ? (
                        <select
                          value={m.position || ''}
                          onChange={(e) => handleMemberChange(m.playerId._id, { position: e.target.value })}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                        >
                          <option value="">-</option>
                          {PLAYER_POSITIONS.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-slate-300">{m.position || '-'}</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {isManager ? (
                        <input
                          type="number"
                          min={1}
                          max={99}
                          defaultValue={m.jerseyNumber || ''}
                          onBlur={(e) => handleMemberChange(m.playerId._id, { jerseyNumber: e.target.value })}
                          className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                        />
                      ) : (
                        <span className="text-slate-300">{m.jerseyNumber || '-'}</span>
                      )}
                    </td>
                    {isManager && (
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleRemoveMember(m.playerId._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 className="text-lg font-semibold text-white mb-2">Tournament History</h2>
        {tournamentHistory.length === 0 ? (
          <p className="text-sm text-slate-400">No tournament registrations yet (coming in Phase 6).</p>
        ) : null}
      </div>
    </div>
  );
};

export default TeamDetailPage;
