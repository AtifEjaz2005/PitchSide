import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Plus, Trophy, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createTournamentRequest, listTournamentsRequest } from '../../services/tournamentService';
import CustomSelect from '../../components/common/CustomSelect';
import Spinner from '../../components/common/Spinner';

const TournamentsListPage = () => {
  const { isAuthenticated, hasRole } = useAuth();
  const canCreate = isAuthenticated && hasRole('tournament_organizer', 'admin');

  const [tournaments, setTournaments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    location: '',
    format: 'league',
    startDate: '',
    endDate: '',
    maxTeams: 8,
    description: '',
    rules: 'Standard FIFA rules. Win = 3 pts, Draw = 1 pt.',
  });

  const loadTournaments = async () => {
    setLoading(true);
    try {
      const res = await listTournamentsRequest({ status: statusFilter });
      setTournaments(res.data.tournaments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTournaments();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createTournamentRequest(form);
      setShowCreate(false);
      setForm({
        name: '',
        location: '',
        format: 'league',
        startDate: '',
        endDate: '',
        maxTeams: 8,
        description: '',
        rules: 'Standard FIFA rules. Win = 3 pts, Draw = 1 pt.',
      });
      await loadTournaments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create tournament.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Tournaments &amp; Leagues</h1>
          <p className="text-sm text-slate-400 mt-1">Browse local competitions, brackets, and schedules</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'ongoing', label: 'Ongoing' },
              { value: 'completed', label: 'Completed' },
            ]}
          />

          {canCreate && (
            <button
              onClick={() => setShowCreate((p) => !p)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Create Tournament
            </button>
          )}
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">New Tournament</h2>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Tournament Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Location / City"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <CustomSelect
              value={form.format}
              onChange={(val) => setForm({ ...form, format: val })}
              options={[
                { value: 'league', label: 'League (Round Robin)' },
                { value: 'knockout', label: 'Knockout Bracket' },
                { value: 'group_knockout', label: 'Group + Knockout' },
              ]}
            />
            <div>
              <label className="text-xs text-slate-400 block mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Max Teams</label>
              <input
                type="number"
                min={2}
                max={64}
                value={form.maxTeams}
                onChange={(e) => setForm({ ...form, maxTeams: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
          <textarea
            rows={2}
            placeholder="Rules & notes..."
            value={form.rules}
            onChange={(e) => setForm({ ...form, rules: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <button type="submit" className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 cursor-pointer">
            Launch Tournament
          </button>
        </form>
      )}

      {loading ? (
        <Spinner label="Loading tournaments..." />
      ) : tournaments.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
          No tournaments created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tournaments.map((t) => (
            <Link
              key={t._id}
              to={`/tournaments/${t._id}`}
              className="group min-h-[310px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_32px_-8px_rgba(190,242,100,0.28)]"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                    <Trophy className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-3 py-1 text-xs uppercase font-semibold text-emerald-400">
                    {t.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white leading-snug group-hover:text-emerald-400 transition">
                  {t.name}
                </h3>
              </div>

              <div className="space-y-3.5 text-sm text-slate-300 pt-5 border-t border-slate-800/80">
                <p className="flex items-center gap-3.5">
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{t.location}</span>
                </p>
                <p className="flex items-center gap-3.5">
                  <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    {new Date(t.startDate).toLocaleDateString()} – {new Date(t.endDate).toLocaleDateString()}
                  </span>
                </p>
                <p className="flex items-center gap-3.5">
                  <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    {t.registeredTeams?.length ?? 0} / {t.maxTeams} Teams ({t.format})
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default TournamentsListPage;
