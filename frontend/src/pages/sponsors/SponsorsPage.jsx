import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, MapPin, Search, Send, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PLAYER_POSITIONS } from '../../utils/roles';
import {
  discoverPlayersRequest,
  discoverTeamsRequest,
  getMySponsorshipsRequest,
  respondSponsorshipOfferRequest,
  sendSponsorshipOfferRequest,
} from '../../services/sponsorshipService';
import CustomSelect from '../../components/common/CustomSelect';
import Spinner from '../../components/common/Spinner';

const SponsorsPage = () => {
  const { user, isAuthenticated, hasRole } = useAuth();
  const isSponsor = isAuthenticated && hasRole('sponsor', 'admin');

  const [tab, setTab] = useState('players');
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [offers, setOffers] = useState([]);
  const [filters, setFilters] = useState({ search: '', position: '', minGoals: '' });
  const [loading, setLoading] = useState(true);
  const [offerModal, setOfferModal] = useState(null);
  const [offerForm, setOfferForm] = useState({ title: '', offerAmount: 500, durationMonths: 6, terms: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDiscovery = async () => {
      setLoading(true);
      try {
        const [pRes, tRes] = await Promise.all([
          discoverPlayersRequest(),
          discoverTeamsRequest(),
        ]);
        setPlayers(pRes.data.players || []);
        setTeams(tRes.data.teams || []);
        if (isAuthenticated) {
          const oRes = await getMySponsorshipsRequest();
          setOffers(oRes.data.offers || []);
        }
      } finally {
        setLoading(false);
      }
    };
    loadDiscovery();
  }, [isAuthenticated]);

  const filteredPlayers = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const minG = filters.minGoals === '' ? 0 : Number(filters.minGoals) || 0;
    return players.filter((p) => {
      if (q && !p.name?.toLowerCase().startsWith(q)) return false;
      if (filters.position && p.profile?.position !== filters.position) return false;
      if ((p.statsSummary?.goals ?? 0) < minG) return false;
      return true;
    });
  }, [players, filters]);

  const filteredTeams = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) => t.name?.toLowerCase().startsWith(q));
  }, [teams, filters.search]);

  const handleSendOffer = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await sendSponsorshipOfferRequest({
        targetType: offerModal.targetType,
        targetId: offerModal.targetId,
        ...offerForm,
        offerAmount: Number(offerForm.offerAmount),
        durationMonths: Number(offerForm.durationMonths),
      });
      setOfferModal(null);
      setOfferForm({ title: '', offerAmount: 500, durationMonths: 6, terms: '' });
      setMsg('Sponsorship offer sent!');
      const oRes = await getMySponsorshipsRequest();
      setOffers(oRes.data.offers || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send offer.');
    }
  };

  const handleOfferDecision = async (id, decision) => {
    setError('');
    try {
      await respondSponsorshipOfferRequest(id, decision);
      const oRes = await getMySponsorshipsRequest();
      setOffers(oRes.data.offers || []);
      setMsg(`Offer ${decision}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update offer.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Briefcase className="h-7 w-7 text-emerald-400" /> Sponsorship &amp; Scouting Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">Discover top-ranked local players &amp; clubs in real time</p>
        </div>

        <div className="flex gap-2.5">
          {['players', 'teams', ...(isAuthenticated ? ['offers'] : [])].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold capitalize cursor-pointer transition ${
                tab === t ? 'bg-emerald-500 text-slate-950' : 'border border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {t === 'offers' ? `My Offers (${offers.length})` : t}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}

      {tab !== 'offers' && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder={tab === 'players' ? 'Type player name...' : 'Type team name...'}
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          {tab === 'players' && (
            <>
              <CustomSelect
                value={filters.position}
                onChange={(val) => setFilters({ ...filters, position: val })}
                options={[
                  { value: '', label: 'All Positions' },
                  ...PLAYER_POSITIONS.map((p) => ({ value: p, label: p })),
                ]}
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="Min Goals (e.g. 2)"
                value={filters.minGoals}
                onChange={(e) =>
                  setFilters({ ...filters, minGoals: e.target.value.replace(/[^0-9]/g, '') })
                }
                className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </>
          )}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading scouting directory..." />
      ) : tab === 'players' ? (
        filteredPlayers.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
            No players matched your live filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPlayers.map((p) => (
              <div
                key={p._id}
                className="min-h-[310px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between gap-4 transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_32px_-8px_rgba(190,242,100,0.28)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                      <User className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
                      Score: {p.rankingScore}
                    </span>
                  </div>
                  <div>
                    <Link to={`/players/${p._id}`} className="text-xl font-bold text-white hover:text-emerald-400 block">
                      {p.name}
                    </Link>
                    <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{p.profile?.position || 'Player'} {p.profile?.city ? `• ${p.profile.city}` : ''}</span>
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-950 p-3 text-center">
                    <div><p className="font-bold text-white text-base">{p.statsSummary?.goals ?? 0}</p><p className="text-xs text-slate-400">Goals</p></div>
                    <div><p className="font-bold text-white text-base">{p.statsSummary?.assists ?? 0}</p><p className="text-xs text-slate-400">Assists</p></div>
                    <div><p className="font-bold text-white text-base">{p.statsSummary?.matchesPlayed ?? 0}</p><p className="text-xs text-slate-400">Matches</p></div>
                  </div>
                </div>
                {isSponsor && (
                  <button
                    onClick={() => setOfferModal({ targetType: 'player', targetId: p._id, label: p.name })}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Send Offer
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : tab === 'teams' ? (
        filteredTeams.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
            No teams matched your live filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTeams.map((t) => (
              <div
                key={t._id}
                className="min-h-[280px] rounded-3xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between gap-4 transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_32px_-8px_rgba(190,242,100,0.28)]"
              >
                <div className="space-y-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                    <Shield className="h-5 w-5" />
                  </span>
                  <div>
                    <Link to={`/teams/${t._id}`} className="text-xl font-bold text-white hover:text-emerald-400 block">
                      {t.name}
                    </Link>
                    <p className="text-sm text-slate-400 mt-1.5">{t.city || t.shortCode} • {t.statsSummary?.points ?? 0} Pts</p>
                  </div>
                </div>
                {isSponsor && (
                  <button
                    onClick={() => setOfferModal({ targetType: 'team', targetId: t._id, label: t.name })}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Sponsor Team
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {offers.length === 0 ? (
            <p className="text-sm text-slate-400">No sponsorship offers yet.</p>
          ) : (
            offers.map((o) => {
              const isSender = o.sponsorId?._id === user?.id;
              return (
                <div key={o._id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase font-semibold text-emerald-400">{o.status} • {o.targetType}</span>
                    <h3 className="text-lg font-bold text-white">{o.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Sponsor: {o.sponsorId?.profile?.companyName || o.sponsorId?.name} →{' '}
                      Target: {o.targetType === 'player' ? o.playerId?.name : o.teamId?.name}
                    </p>
                    <p className="text-sm text-slate-300 mt-2">
                      ${o.offerAmount} / {o.durationMonths} months — {o.terms}
                    </p>
                  </div>

                  {o.status === 'pending' && (
                    <div className="flex gap-2 shrink-0">
                      {!isSender && (
                        <>
                          <button onClick={() => handleOfferDecision(o._id, 'accepted')} className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 cursor-pointer">
                            Accept
                          </button>
                          <button onClick={() => handleOfferDecision(o._id, 'rejected')} className="rounded-xl border border-red-500/40 px-3.5 py-2 text-xs text-red-300 cursor-pointer">
                            Reject
                          </button>
                        </>
                      )}
                      {isSender && (
                        <button onClick={() => handleOfferDecision(o._id, 'cancelled')} className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs text-slate-300 cursor-pointer">
                          Cancel Offer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {offerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleSendOffer} className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Send Offer to {offerModal.label}</h2>
            <input
              type="text"
              required
              placeholder="Offer Title (e.g., Boot & Kit Sponsorship)"
              value={offerForm.title}
              onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={0}
                placeholder="Amount ($)"
                value={offerForm.offerAmount}
                onChange={(e) => setOfferForm({ ...offerForm, offerAmount: e.target.value })}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                min={1}
                max={60}
                placeholder="Months"
                value={offerForm.durationMonths}
                onChange={(e) => setOfferForm({ ...offerForm, durationMonths: e.target.value })}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Sponsorship terms and deliverables..."
              value={offerForm.terms}
              onChange={(e) => setOfferForm({ ...offerForm, terms: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setOfferModal(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 cursor-pointer">
                Send Offer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SponsorsPage;
