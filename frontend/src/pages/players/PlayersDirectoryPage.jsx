import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, User } from 'lucide-react';
import { listPlayersRequest } from '../../services/userService';
import { PLAYER_POSITIONS } from '../../utils/roles';
import { resolveMediaUrl } from '../../utils/media';
import CustomSelect from '../../components/common/CustomSelect';
import Spinner from '../../components/common/Spinner';

const PlayersDirectoryPage = () => {
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlayers = async () => {
      setLoading(true);
      try {
        const res = await listPlayersRequest({ position });
        setPlayers(res.data.players || []);
      } finally {
        setLoading(false);
      }
    };
    loadPlayers();
  }, [position]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => p.name?.toLowerCase().startsWith(q));
  }, [players, search]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Players Directory</h1>
          <p className="text-sm text-slate-400 mt-1">Browse local talent, positions, and career stats</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type player name..."
              className="w-64 rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <CustomSelect
            value={position}
            onChange={setPosition}
            options={[
              { value: '', label: 'All Positions' },
              ...PLAYER_POSITIONS.map((p) => ({ value: p, label: p })),
            ]}
          />
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading players..." />
      ) : filteredPlayers.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
          No players matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPlayers.map((p) => (
            <Link
              key={p._id}
              to={`/players/${p._id}`}
              className="group min-h-[300px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_32px_-8px_rgba(190,242,100,0.28)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-16 w-16 rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center shrink-0">
                    {p.profile?.avatarUrl ? (
                      <img src={resolveMediaUrl(p.profile.avatarUrl)} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-7 w-7 text-slate-500" />
                    )}
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
                    {p.profile?.position || 'Player'}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition">
                    {p.name}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-400">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{p.profile?.city || 'Local League'}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-800/80 bg-slate-950/90 p-3.5 text-center">
                <div>
                  <p className="font-bold text-white text-lg">{p.statsSummary?.matchesPlayed ?? 0}</p>
                  <p className="text-xs text-slate-400">Matches</p>
                </div>
                <div>
                  <p className="font-bold text-emerald-400 text-lg">{p.statsSummary?.goals ?? 0}</p>
                  <p className="text-xs text-slate-400">Goals</p>
                </div>
                <div>
                  <p className="font-bold text-white text-lg">{p.statsSummary?.assists ?? 0}</p>
                  <p className="text-xs text-slate-400">Assists</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlayersDirectoryPage;
