import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Calendar, CheckCircle2, MapPin, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMatchByIdRequest } from '../../services/matchService';
import LineupBuilder from '../../components/matches/LineupBuilder';
import MatchReportForm from '../../components/matches/MatchReportForm';
import MatchComments from '../../components/matches/MatchComments';
import Spinner from '../../components/common/Spinner';

const EVENT_BADGES = {
  goal: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  yellow_card: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  red_card: 'bg-red-500/15 text-red-300 border-red-500/40',
  substitution: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
};

const MatchDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, hasRole } = useAuth();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMatchByIdRequest(id);
        setMatch(res.data.match);
      } catch (err) {
        setError(err.response?.data?.message || 'Match not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Spinner label="Loading match center..." />;
  if (!match) return <div className="p-10 text-center text-red-300">{error || 'Match not found'}</div>;

  const isAdmin = isAuthenticated && hasRole('admin');
  const canManageTeamA = isAuthenticated && (match.teamA?.managerId === user?.id || isAdmin);
  const canManageTeamB = isAuthenticated && (match.teamB?.managerId === user?.id || isAdmin);
  const canSubmitReport =
    isAuthenticated &&
    match.status !== 'cancelled' &&
    (match.officialId?._id === user?.id ||
      match.tournamentId?.organizerId === user?.id ||
      hasRole('match_official') ||
      isAdmin);

  const handleUpdated = (updatedMatch, successMessage) => {
    setMatch(updatedMatch);
    setError('');
    setMsg(successMessage);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <Link to="/matches" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Matches
      </Link>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" /> <span>{error}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> <span>{msg}</span>
        </div>
      )}

      {/* Scoreboard */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center space-y-4">
        <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
          {match.tournamentId?.name} • {match.round} • {match.status}
        </p>
        <div className="grid grid-cols-3 items-center gap-4 max-w-2xl mx-auto">
          <Link to={`/teams/${match.teamA?._id}`} className="text-lg sm:text-2xl font-bold text-white hover:text-emerald-400">
            {match.teamA?.name}
          </Link>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 py-3 px-4 text-2xl sm:text-4xl font-extrabold text-white">
            {match.status === 'completed' ? `${match.score.teamA} - ${match.score.teamB}` : 'VS'}
          </div>
          <Link to={`/teams/${match.teamB?._id}`} className="text-lg sm:text-2xl font-bold text-white hover:text-emerald-400">
            {match.teamB?.name}
          </Link>
        </div>
        <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(match.scheduledAt).toLocaleString()}</span>
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {match.venueId?.name} ({match.venueId?.city})</span>
          {match.officialId && <span className="inline-flex items-center gap-1"><UserCheck className="h-3.5 w-3.5" /> Official: {match.officialId.name}</span>}
        </div>
      </div>

      {/* Match Events Timeline */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Match Events</h2>
        {match.events?.length === 0 ? (
          <p className="text-sm text-slate-400">No match events logged yet.</p>
        ) : (
          <div className="space-y-2">
            {[...match.events]
              .sort((a, b) => a.minute - b.minute)
              .map((ev, idx) => (
                <div key={ev._id || idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-emerald-400 font-bold">{ev.minute}&apos;</span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] uppercase font-semibold ${EVENT_BADGES[ev.type]}`}>
                      {ev.type.replace('_', ' ')}
                    </span>
                    <span className="font-medium text-white">{ev.playerId?.name || 'Player'}</span>
                    {ev.assistBy && <span className="text-xs text-slate-400">(Assist: {ev.assistBy.name})</span>}
                    {ev.substitutedFor && <span className="text-xs text-slate-400">(For: {ev.substitutedFor.name})</span>}
                  </div>
                  <span className="text-xs text-slate-500">
                    {ev.teamId === match.teamA?._id ? match.teamA?.name : match.teamB?.name}
                  </span>
                </div>
              ))}
          </div>
        )}
        {match.reportNotes && <p className="mt-4 text-xs text-slate-400 border-t border-slate-800 pt-3">Official Notes: {match.reportNotes}</p>}
      </div>

      {/* Starting XIs Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { label: match.teamA?.name, list: match.lineups?.teamA || [] },
          { label: match.teamB?.name, list: match.lineups?.teamB || [] },
        ].map((side) => (
          <div key={side.label} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
            <h3 className="font-semibold text-white mb-3">{side.label} — Starting XI ({side.list.length})</h3>
            {side.list.length === 0 ? (
              <p className="text-xs text-slate-400">Starting lineup not submitted yet.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {side.list.map((p) => (
                  <li key={p.playerId?._id} className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2">
                    <span className="text-white">{p.playerId?.name}</span>
                    <span className="text-xs text-slate-400">
                      {p.position || '-'} {p.jerseyNumber ? `• #${p.jerseyNumber}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {/* Authorized Lineup Builders */}
      {(canManageTeamA || canManageTeamB) && match.status !== 'cancelled' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {canManageTeamA && (
            <LineupBuilder match={match} teamSide="teamA" team={match.teamA} onSaved={handleUpdated} onError={setError} />
          )}
          {canManageTeamB && (
            <LineupBuilder match={match} teamSide="teamB" team={match.teamB} onSaved={handleUpdated} onError={setError} />
          )}
        </div>
      )}

      {/* Official Post-Match Report Form */}
      {canSubmitReport && (
        <MatchReportForm match={match} onSubmitted={handleUpdated} onError={setError} />
      )}

      {/* Post-Match Comments & Interaction */}
      <MatchComments matchId={match._id} />
    </div>
  );
};

export default MatchDetailPage;
