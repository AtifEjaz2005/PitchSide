import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CalendarPlus, CheckCircle2, Trash2, Wand2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getTournamentByIdRequest,
  registerTeamInTournamentRequest,
  updateTournamentRequest,
  withdrawTeamFromTournamentRequest,
} from '../../services/tournamentService';
import { getMyTeamsRequest, listTeamsRequest } from '../../services/teamService';
import { listVenuesRequest } from '../../services/venueService';
import { listPlayersRequest } from '../../services/userService';
import {
  cancelFixtureRequest,
  createFixtureRequest,
  generateFixturesRequest,
} from '../../services/fixtureService';
import Spinner from '../../components/common/Spinner';

const TournamentDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, hasRole } = useAuth();
  const [tournament, setTournament] = useState(null);
  const [fixtures, setFixtures] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [fixtureForm, setFixtureForm] = useState({
    teamA: '',
    teamB: '',
    venueId: '',
    officialId: '',
    scheduledAt: '',
    round: 'Matchday 1',
  });
  const [genForm, setGenForm] = useState({ venueId: '', startDate: '', daysBetweenRounds: 3 });

  const loadAll = async () => {
    try {
      const [tRes, vRes, oRes, allTRes] = await Promise.all([
        getTournamentByIdRequest(id),
        listVenuesRequest({ activeOnly: true }),
        listPlayersRequest({ role: 'match_official' }),
        listTeamsRequest(),
      ]);
      setTournament(tRes.data.tournament);
      setFixtures(tRes.data.fixtures || []);
      setVenues(vRes.data.venues || []);
      setOfficials(oRes.data.players || []);
      setAllTeams(allTRes.data.teams || []);

      if (isAuthenticated) {
        const myRes = await getMyTeamsRequest();
        setMyTeams(myRes.data.teams || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load tournament.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id, isAuthenticated]);

  if (loading) return <Spinner label="Loading tournament..." />;
  if (!tournament) return <div className="p-10 text-center text-red-300">{error || 'Tournament not found'}</div>;

  const isOrganizer =
    isAuthenticated && (tournament.organizerId?._id === user?.id || hasRole('admin'));
  const teamPool = isOrganizer ? allTeams : myTeams;

  const handleRegisterTeam = async (e) => {
    e.preventDefault();
    if (!selectedTeamId) return;
    setError('');
    setMsg('');
    try {
      const res = await registerTeamInTournamentRequest(id, selectedTeamId);
      setTournament(res.data.tournament);
      setSelectedTeamId('');
      setMsg('Team registered in tournament.');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  const handleWithdrawTeam = async (teamId) => {
    setError('');
    try {
      const res = await withdrawTeamFromTournamentRequest(id, teamId);
      setTournament(res.data.tournament);
      setMsg('Team removed from tournament.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove team.');
    }
  };

  const handleScheduleFixture = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await createFixtureRequest({ ...fixtureForm, tournamentId: id });
      setMsg('Fixture scheduled with zero conflicts!');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Scheduling conflict detected.');
    }
  };

  const handleAutoGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await generateFixturesRequest(id, genForm);
      setMsg(res.message);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate fixtures.');
    }
  };

  const handleCancelFixture = async (matchId) => {
    setError('');
    try {
      await cancelFixtureRequest(matchId);
      setMsg('Fixture cancelled and slot freed.');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel fixture.');
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await updateTournamentRequest(id, { status });
      await loadAll();
      setMsg(`Tournament marked as ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <Link to="/tournaments" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Tournaments
      </Link>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            {tournament.format} • {tournament.status}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white">{tournament.name}</h1>
          <p className="text-xs text-slate-400 mt-1">
            {tournament.location} • Organizer: {tournament.organizerId?.name}
          </p>
          <p className="mt-3 text-sm text-slate-300">{tournament.rules}</p>
        </div>

        {isOrganizer && (
          <div className="flex flex-col gap-2 shrink-0">
            <label className="text-xs text-slate-400">Tournament Status</label>
            <select
              value={tournament.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
          <h2 className="font-semibold text-white">
            Registered Teams ({tournament.registeredTeams?.length ?? 0}/{tournament.maxTeams})
          </h2>

          {isAuthenticated && (isOrganizer || hasRole('team_manager')) && (
            <form onSubmit={handleRegisterTeam} className="flex gap-2">
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="">Select team to register</option>
                {teamPool.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
              <button type="submit" className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 cursor-pointer">
                Add
              </button>
            </form>
          )}

          <div className="space-y-2">
            {tournament.registeredTeams?.length === 0 ? (
              <p className="text-xs text-slate-400">No teams registered yet.</p>
            ) : (
              tournament.registeredTeams.map((t) => (
                <div key={t._id} className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2 text-sm">
                  <Link to={`/teams/${t._id}`} className="text-white hover:text-emerald-400">
                    {t.name}
                  </Link>
                  {isOrganizer && (
                    <button onClick={() => handleWithdrawTeam(t._id)} className="text-red-400 hover:text-red-300 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {isOrganizer && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <form onSubmit={handleScheduleFixture} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
                <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
                  <CalendarPlus className="h-4 w-4 text-emerald-400" /> Schedule Single Fixture
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    required
                    value={fixtureForm.teamA}
                    onChange={(e) => setFixtureForm({ ...fixtureForm, teamA: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="">Team A</option>
                    {tournament.registeredTeams?.map((t) => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                  <select
                    required
                    value={fixtureForm.teamB}
                    onChange={(e) => setFixtureForm({ ...fixtureForm, teamB: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="">Team B</option>
                    {tournament.registeredTeams?.map((t) => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <select
                  required
                  value={fixtureForm.venueId}
                  onChange={(e) => setFixtureForm({ ...fixtureForm, venueId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  <option value="">Select Venue (create venues on Matches page)</option>
                  {venues.map((v) => (
                    <option key={v._id} value={v._id}>{v.name} ({v.city})</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    required
                    value={fixtureForm.scheduledAt}
                    onChange={(e) => setFixtureForm({ ...fixtureForm, scheduledAt: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={fixtureForm.round}
                    onChange={(e) => setFixtureForm({ ...fixtureForm, round: e.target.value })}
                    placeholder="Round / Matchday"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <select
                  value={fixtureForm.officialId}
                  onChange={(e) => setFixtureForm({ ...fixtureForm, officialId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  <option value="">Assign Match Official (Optional)</option>
                  {officials.map((o) => (
                    <option key={o._id} value={o._id}>{o.name}</option>
                  ))}
                </select>
                <button type="submit" className="w-full rounded-xl bg-emerald-500 py-2 text-xs font-semibold text-slate-950 cursor-pointer">
                  Schedule Match
                </button>
              </form>

              <form onSubmit={handleAutoGenerate} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3 h-fit">
                <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
                  <Wand2 className="h-4 w-4 text-emerald-400" /> Auto-Generate Fixtures
                </h3>
                <select
                  required
                  value={genForm.venueId}
                  onChange={(e) => setGenForm({ ...genForm, venueId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                >
                  <option value="">Select Primary Venue</option>
                  {venues.map((v) => (
                    <option key={v._id} value={v._id}>{v.name} ({v.city})</option>
                  ))}
                </select>
                <input
                  type="datetime-local"
                  required
                  value={genForm.startDate}
                  onChange={(e) => setGenForm({ ...genForm, startDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={genForm.daysBetweenRounds}
                  onChange={(e) => setGenForm({ ...genForm, daysBetweenRounds: Number(e.target.value) })}
                  placeholder="Days between matches"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
                />
                <button type="submit" className="w-full rounded-xl border border-emerald-500/50 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer">
                  Generate Conflict-Free Schedule
                </button>
              </form>
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <h2 className="font-semibold text-white mb-4">Tournament Fixtures ({fixtures.length})</h2>
            {fixtures.length === 0 ? (
              <p className="text-sm text-slate-400">No fixtures scheduled yet.</p>
            ) : (
              <div className="space-y-3">
                {fixtures.map((m) => (
                  <div key={m._id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase text-emerald-400 font-semibold">
                        {m.round} • {m.status}
                      </p>
                      <p className="text-base font-bold text-white mt-0.5">
                        {m.teamA?.name}{' '}
                        <span className="text-emerald-400 font-semibold mx-1">
                          {m.status === 'completed' ? `${m.score?.teamA} - ${m.score?.teamB}` : 'vs'}
                        </span>{' '}
                        {m.teamB?.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(m.scheduledAt).toLocaleString()} • {m.venueId?.name}
                        {m.officialId ? ` • Ref: ${m.officialId.name}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/matches/${m._id}`}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                      >
                        Match Center →
                      </Link>
                      {isOrganizer && m.status === 'scheduled' && (
                        <button
                          onClick={() => handleCancelFixture(m._id)}
                          className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentDetailPage;
