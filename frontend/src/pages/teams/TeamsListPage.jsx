import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Search, Shield, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createTeamRequest, listTeamsRequest } from '../../services/teamService';
import { resolveMediaUrl } from '../../utils/media';
import Spinner from '../../components/common/Spinner';

const TeamsListPage = () => {
  const { isAuthenticated, hasRole } = useAuth();
  const canCreateTeam = isAuthenticated && hasRole('team_manager', 'admin');

  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', shortCode: '', city: '', description: '' });
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const loadTeams = async () => {
    setLoading(true);
    try {
      const res = await listTeamsRequest();
      setTeams(res.data.teams || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((team) => team.name?.toLowerCase().startsWith(q));
  }, [teams, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await createTeamRequest(form);
      setForm({ name: '', shortCode: '', city: '', description: '' });
      setShowCreate(false);
      await loadTeams();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create team.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Teams &amp; Squads</h1>
          <p className="text-sm text-slate-400 mt-1">Discover local clubs, rosters, and team records</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type team name..."
              className="w-64 rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {canCreateTeam && (
            <button
              onClick={() => setShowCreate((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Create Team
            </button>
          )}
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Register a New Team</h2>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Team Name (e.g., Wah United FC)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              maxLength={5}
              placeholder="Short Code (e.g., WUFC)"
              value={form.shortCode}
              onChange={(e) => setForm({ ...form, shortCode: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Team bio / description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={creating} className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer">
              {creating ? 'Creating...' : 'Save Team'}
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner label="Loading teams..." />
      ) : filteredTeams.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
          No teams starting with &quot;{search}&quot;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTeams.map((team) => (
            <Link
              key={team._id}
              to={`/teams/${team._id}`}
              className="group min-h-[300px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_32px_-8px_rgba(190,242,100,0.28)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-14 w-14 rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
                    {team.logoUrl ? (
                      <img src={resolveMediaUrl(team.logoUrl)} alt={team.name} className="h-full w-full object-cover" />
                    ) : (
                      <Shield className="h-7 w-7 text-emerald-400" />
                    )}
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
                    {team.shortCode || 'FC'}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition">
                    {team.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 line-clamp-2">
                    {team.description || 'Local football club competing on PitchSide.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm text-slate-300 border-t border-slate-800/80 pt-4">
                <p className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{team.city || 'Local League'}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{team.roster?.length ?? 0} Players • {team.statsSummary?.points ?? 0} Pts</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeamsListPage;
