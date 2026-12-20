import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Shield, User } from 'lucide-react';
import { getUserProfileRequest } from '../../services/userService';
import { resolveMediaUrl } from '../../utils/media';
import Spinner from '../../components/common/Spinner';

const PlayerProfilePage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getUserProfileRequest(id);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Player not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Spinner label="Loading player profile..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-red-300">
        <p>{error}</p>
        <Link to="/players" className="mt-4 inline-block text-emerald-400 hover:underline">
          Back to Players
        </Link>
      </div>
    );
  }

  const { user, teams, matchHistory } = data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <Link to="/players" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Players
      </Link>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
        <div className="h-24 w-24 rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
          {user.profile?.avatarUrl ? (
            <img src={resolveMediaUrl(user.profile.avatarUrl)} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            <User className="h-10 w-10 text-slate-500" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            {user.profile?.position && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                {user.profile.position}
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-slate-400">
            {user.profile?.city && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {user.profile.city}
              </span>
            )}
            {user.profile?.age && <span>Age: {user.profile.age}</span>}
          </div>
          {user.profile?.bio && <p className="mt-3 text-sm text-slate-300">{user.profile.bio}</p>}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" /> Current Teams
          </h2>
          {teams.length === 0 ? (
            <p className="text-sm text-slate-400">Not currently registered with any team.</p>
          ) : (
            <div className="space-y-3">
              {teams.map((t) => (
                <Link
                  key={t._id}
                  to={`/teams/${t._id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 hover:border-emerald-500/50 transition"
                >
                  <span className="font-medium text-white">{t.name}</span>
                  <span className="text-xs text-slate-400">{t.city || t.shortCode}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Match History</h2>
          {matchHistory.length === 0 ? (
            <p className="text-sm text-slate-400">No completed matches logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {matchHistory.map((m) => (
                <Link
                  key={m._id}
                  to={`/matches/${m._id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm hover:border-emerald-500/50 transition"
                >
                  <div>
                    <p className="font-medium text-white">
                      {m.teamA?.name} {m.score?.teamA} - {m.score?.teamB} {m.teamB?.name}
                    </p>
                    <p className="text-xs text-slate-400">{m.tournamentId?.name} • {m.round}</p>
                  </div>
                  <span className="text-xs text-slate-500">{new Date(m.scheduledAt).toLocaleDateString()}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerProfilePage;
