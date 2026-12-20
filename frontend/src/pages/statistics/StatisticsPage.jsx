import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Award, BarChart3, Flame, Trophy } from 'lucide-react';
import { listTournamentsRequest } from '../../services/tournamentService';
import {
  getStandingsRequest,
  getTopAssistsRequest,
  getTopScorersRequest,
  getTournamentStatsRequest,
} from '../../services/statsService';
import CustomSelect from '../../components/common/CustomSelect';
import Spinner from '../../components/common/Spinner';

const StatisticsPage = () => {
  const [tournaments, setTournaments] = useState([]);
  const [tournamentId, setTournamentId] = useState('');
  const [standings, setStandings] = useState([]);
  const [scorers, setScorers] = useState([]);
  const [assists, setAssists] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTournamentsRequest().then((res) => {
      const list = res.data.tournaments || [];
      setTournaments(list);
      if (list.length > 0) {
        setTournamentId(list[0]._id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!tournamentId) return;
    const loadStats = async () => {
      setLoading(true);
      try {
        const [stRes, scRes, asRes, sumRes] = await Promise.all([
          getStandingsRequest(tournamentId),
          getTopScorersRequest(tournamentId, 10),
          getTopAssistsRequest(tournamentId, 10),
          getTournamentStatsRequest(tournamentId),
        ]);
        setStandings(stRes.data.standings || []);
        setScorers(scRes.data.scorers || []);
        setAssists(asRes.data.assists || []);
        setSummary(sumRes.data.metrics || null);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [tournamentId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <BarChart3 className="h-7 w-7 text-emerald-400" /> Standings &amp; Analytics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Computed dynamically via MongoDB Aggregation Pipelines
          </p>
        </div>

        {tournaments.length > 0 && (
          <CustomSelect
            value={tournamentId}
            onChange={setTournamentId}
            className="min-w-[260px]"
            placeholder="Select League"
            options={tournaments.map((t) => ({ value: t._id, label: t.name }))}
          />
        )}
      </div>

      {loading ? (
        <Spinner label="Running MongoDB aggregation pipelines..." />
      ) : tournaments.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-10 text-center text-slate-400">
          No tournaments available yet.
        </div>
      ) : (
        <>
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {[
                ['Completed Matches', summary.completedMatches],
                ['Total Goals', summary.totalGoals],
                ['Avg Goals / Match', summary.avgGoalsPerMatch],
                ['Yellow Cards', summary.totalYellowCards],
                ['Red Cards', summary.totalRedCards],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="min-h-[145px] rounded-2xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col items-center justify-center text-center"
                >
                  <p className="text-3xl font-extrabold text-white">{val}</p>
                  <p className="text-xs text-slate-400 mt-2">{label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-7">
            <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-emerald-400" /> League Standings
            </h2>
            {standings.length === 0 ? (
              <p className="text-sm text-slate-400">No completed matches yet for this league.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="py-3.5 pr-3">#</th>
                      <th className="py-3.5 pr-4">Team</th>
                      <th className="py-3.5 px-2 text-center">MP</th>
                      <th className="py-3.5 px-2 text-center">W</th>
                      <th className="py-3.5 px-2 text-center">D</th>
                      <th className="py-3.5 px-2 text-center">L</th>
                      <th className="py-3.5 px-2 text-center">GF</th>
                      <th className="py-3.5 px-2 text-center">GA</th>
                      <th className="py-3.5 px-2 text-center">GD</th>
                      <th className="py-3.5 pl-3 text-right">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {standings.map((row, idx) => (
                      <tr key={row.teamId} className="hover:bg-slate-800/30">
                        <td className="py-4 pr-3 font-mono text-slate-400">{idx + 1}</td>
                        <td className="py-4 pr-4">
                          <Link to={`/teams/${row.teamId}`} className="font-semibold text-white hover:text-emerald-400">
                            {row.teamName}
                          </Link>
                        </td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.matchesPlayed}</td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.wins}</td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.draws}</td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.losses}</td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.goalsFor}</td>
                        <td className="py-4 px-2 text-center text-slate-300">{row.goalsAgainst}</td>
                        <td className="py-4 px-2 text-center font-mono text-slate-300">{row.goalDifference}</td>
                        <td className="py-4 pl-3 text-right font-bold text-emerald-400">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {standings.length > 0 && (
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-7">
              <h2 className="text-xl font-bold text-white mb-5">Goals vs Points Comparison</h2>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={standings}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222b1d" />
                    <XAxis dataKey="shortCode" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      cursor={false}
                      contentStyle={{
                        backgroundColor: '#11160e',
                        borderColor: '#33402b',
                        borderRadius: '12px',
                        color: '#f4f6f0',
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '12px' }} />
                    <Bar dataKey="points" name="Points" fill="#bef264" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="goalsFor" name="Goals" fill="#65a30d" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="min-h-[280px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7">
              <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2.5">
                <Flame className="h-5 w-5 text-emerald-400" /> Top Scorers
              </h2>
              {scorers.length === 0 ? (
                <p className="text-sm text-slate-400">No goals recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {scorers.map((s, idx) => (
                    <Link
                      key={s.playerId}
                      to={`/players/${s.playerId}`}
                      className="flex items-center justify-between rounded-xl bg-slate-950 px-4 py-3.5 hover:border hover:border-emerald-500/40"
                    >
                      <span className="text-sm font-medium text-white">
                        <span className="font-mono text-slate-500 mr-2">{idx + 1}.</span>
                        {s.playerName}
                      </span>
                      <span className="font-bold text-emerald-400">{s.goals} Goals</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="min-h-[280px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7">
              <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2.5">
                <Award className="h-5 w-5 text-emerald-400" /> Top Assist Providers
              </h2>
              {assists.length === 0 ? (
                <p className="text-sm text-slate-400">No assists recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {assists.map((a, idx) => (
                    <Link
                      key={a.playerId}
                      to={`/players/${a.playerId}`}
                      className="flex items-center justify-between rounded-xl bg-slate-950 px-4 py-3.5 hover:border hover:border-emerald-500/40"
                    >
                      <span className="text-sm font-medium text-white">
                        <span className="font-mono text-slate-500 mr-2">{idx + 1}.</span>
                        {a.playerName}
                      </span>
                      <span className="font-bold text-emerald-400">{a.assists} Assists</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StatisticsPage;
