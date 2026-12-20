import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CalendarCheck2,
  ClipboardList,
  MessageSquareText,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getStandingsRequest } from '../../services/statsService';
import { listFixturesRequest } from '../../services/fixtureService';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [topStandings, setTopStandings] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);

  useEffect(() => {
    Promise.all([
      getStandingsRequest().catch(() => ({ data: { standings: [] } })),
      listFixturesRequest({ status: 'scheduled' }).catch(() => ({ data: { matches: [] } })),
    ]).then(([stRes, fxRes]) => {
      setTopStandings((stRes.data?.standings || []).slice(0, 4));
      setUpcomingMatches((fxRes.data?.matches || []).slice(0, 4));
    });
  }, []);

  const features = [
    {
      icon: CalendarCheck2,
      title: 'Conflict-Free Scheduling',
      desc: 'Automated clash detection prevents venue double-bookings and team fixture overlaps.',
    },
    {
      icon: BarChart3,
      title: 'Automated League Tables',
      desc: 'Real-time standings, goal difference, and top scorers computed by MongoDB pipelines.',
    },
    {
      icon: ClipboardList,
      title: 'Starting XI & Match Reports',
      desc: 'Managers pick matchday lineups and referees submit verified post-match events.',
    },
    {
      icon: MessageSquareText,
      title: 'Post-Match Fan Comments',
      desc: 'Threaded match reactions, replies, editing, and community moderation tools.',
    },
    {
      icon: Briefcase,
      title: 'Sponsorship Discovery',
      desc: 'Sponsors filter ranked grassroots players and clubs to send direct collaboration offers.',
    },
    {
      icon: ShieldCheck,
      title: 'Role-Based Control',
      desc: 'Dedicated permissions for Players, Managers, Organizers, Officials, Sponsors & Admins.',
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 space-y-16">
      {/* Split Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 space-y-5"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
            Elevate Every Match.{' '}
            <span className="text-emerald-400">Own Your Local League.</span>
          </h1>

          <p className="text-slate-300/90 text-base sm:text-lg leading-relaxed max-w-xl">
            One unified football hub for local tournaments, conflict-free pitch booking, Starting XI lineups, matchday stats, and talent scouting.
          </p>

          <div className="pt-2 flex flex-wrap gap-3.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/matches"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-7 py-3 text-sm font-semibold text-white hover:border-emerald-400/60"
                >
                  View Matches
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Create Account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-7 py-3 text-sm font-semibold text-white hover:border-emerald-400/60"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6 relative"
        >
          <div className="absolute -inset-2 rounded-3xl bg-emerald-500/15 blur-2xl pointer-events-none" />
          <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-slate-900 shadow-2xl">
            <img
              src="/hero-pitch.avif"
              alt="PitchSide Football Arena"
              className="h-[320px] sm:h-[400px] w-full object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* Live Database Snapshots */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Trophy className="h-4 w-4" />
              </span>
              Top League Standings
            </h2>
            <Link to="/statistics" className="text-xs font-semibold text-emerald-400 hover:underline">
              Full Table →
            </Link>
          </div>
          {topStandings.length === 0 ? (
            <p className="text-sm text-slate-400">No completed matches logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {topStandings.map((row, idx) => (
                <Link
                  key={row.teamId}
                  to={`/teams/${row.teamId}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/90 px-4 py-3 text-sm hover:border-emerald-400/50 transition"
                >
                  <span className="text-white font-medium flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 font-mono text-xs text-emerald-400">
                      {idx + 1}
                    </span>
                    {row.teamName}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                    {row.points} pts
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Users className="h-4 w-4" />
              </span>
              Upcoming Fixtures
            </h2>
            <Link to="/matches" className="text-xs font-semibold text-emerald-400 hover:underline">
              All Matches →
            </Link>
          </div>
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-slate-400">No upcoming scheduled fixtures right now.</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingMatches.map((m) => (
                <Link
                  key={m._id}
                  to={`/matches/${m._id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/90 px-4 py-3 text-sm hover:border-emerald-400/50 transition"
                >
                  <span className="text-white font-medium">
                    {m.teamA?.name} <span className="text-emerald-400 mx-1">vs</span> {m.teamB?.name}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(m.scheduledAt).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Award className="h-4 w-4" /> Complete League Ecosystem
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="group rounded-2xl border border-slate-800 bg-slate-900/85 p-6 hover:border-emerald-400/50 hover:shadow-[0_12px_30px_-10px_rgba(190,242,100,0.2)] transition"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
