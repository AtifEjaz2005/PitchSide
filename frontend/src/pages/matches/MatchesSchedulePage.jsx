import { useEffect, useState } from 'react';
import { Layers, MapPin, Navigation, Plus, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { listFixturesRequest } from '../../services/fixtureService';
import { getAssignedMatchesRequest } from '../../services/matchService';
import { createVenueRequest, listVenuesRequest } from '../../services/venueService';
import MatchCarousel from '../../components/matches/MatchCarousel';
import CustomSelect from '../../components/common/CustomSelect';
import Spinner from '../../components/common/Spinner';

const MatchesSchedulePage = () => {
  const { isAuthenticated, hasRole } = useAuth();
  const canManageVenues = isAuthenticated && hasRole('tournament_organizer', 'admin');
  const isOfficial = isAuthenticated && hasRole('match_official', 'admin');

  const [fixtures, setFixtures] = useState([]);
  const [venues, setVenues] = useState([]);
  const [assignedOnly, setAssignedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showVenueForm, setShowVenueForm] = useState(false);
  const [venueForm, setVenueForm] = useState({
    name: '',
    city: '',
    address: '',
    surface: 'turf',
    capacity: 250,
  });
  const [venueErr, setVenueErr] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, vRes] = await Promise.all([
        assignedOnly ? getAssignedMatchesRequest() : listFixturesRequest(),
        listVenuesRequest(),
      ]);
      setFixtures(fRes.data.matches || []);
      setVenues(vRes.data.venues || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [assignedOnly]);

  const handleAddVenue = async (e) => {
    e.preventDefault();
    setVenueErr('');
    try {
      await createVenueRequest(venueForm);
      setVenueForm({ name: '', city: '', address: '', surface: 'turf', capacity: 250 });
      setShowVenueForm(false);
      await loadData();
    } catch (err) {
      setVenueErr(err.response?.data?.message || 'Could not create venue.');
    }
  };

  const upcomingMatches = fixtures.filter((m) => m.status === 'scheduled' || m.status === 'postponed');
  const completedMatches = fixtures.filter((m) => m.status === 'completed');
  const cancelledMatches = fixtures.filter((m) => m.status === 'cancelled');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Matches &amp; Venues</h1>
          <p className="text-sm text-slate-400 mt-1">
            Swipe or use arrows to browse matches, and inspect registered football venues
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {isOfficial && (
            <button
              onClick={() => setAssignedOnly((p) => !p)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold cursor-pointer transition ${
                assignedOnly
                  ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-200'
              }`}
            >
              {assignedOnly ? 'Showing Assigned to Me' : 'Assigned to Me'}
            </button>
          )}

          {canManageVenues && (
            <button
              onClick={() => setShowVenueForm((p) => !p)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Venue
            </button>
          )}
        </div>
      </div>

      {showVenueForm && (
        <form onSubmit={handleAddVenue} className="rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Register Football Venue</h2>
          {venueErr && <p className="text-sm text-red-400">{venueErr}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              placeholder="Venue / Ground Name"
              value={venueForm.name}
              onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={venueForm.city}
              onChange={(e) => setVenueForm({ ...venueForm, city: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Street / Address"
              value={venueForm.address}
              onChange={(e) => setVenueForm({ ...venueForm, address: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <CustomSelect
              value={venueForm.surface}
              onChange={(val) => setVenueForm({ ...venueForm, surface: val })}
              options={[
                { value: 'turf', label: 'Artificial Turf' },
                { value: 'grass', label: 'Natural Grass' },
                { value: 'futsal', label: 'Futsal Court' },
              ]}
            />
            <input
              type="number"
              min={0}
              placeholder="Capacity"
              value={venueForm.capacity}
              onChange={(e) => setVenueForm({ ...venueForm, capacity: Number(e.target.value) })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <button type="submit" className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 cursor-pointer">
            Save Venue
          </button>
        </form>
      )}

      {loading ? (
        <Spinner label="Loading match schedules & venues..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-9 space-y-8">
            <MatchCarousel
              title="Upcoming Matches"
              matches={upcomingMatches}
              emptyText="No upcoming scheduled matches right now."
            />
            <MatchCarousel
              title="Completed Matches"
              matches={completedMatches}
              emptyText="No completed matches logged yet."
            />
            <MatchCarousel
              title="Cancelled Matches"
              matches={cancelledMatches}
              emptyText="No cancelled matches."
            />
          </div>

          <aside className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Venues</h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-400">
                {venues.length}
              </span>
            </div>

            {venues.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-sm text-slate-400">
                No venues registered yet.
              </div>
            ) : (
              <div className="space-y-4">
                {venues.map((v) => (
                  <div
                    key={v._id}
                    className="min-h-[225px] rounded-3xl border border-slate-800 bg-slate-900/85 p-6 flex flex-col justify-between transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_30px_-8px_rgba(190,242,100,0.25)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xl font-bold text-white leading-snug">{v.name}</h3>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase shrink-0 ${
                          v.isActive
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/15 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {v.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm text-slate-300 pt-4 border-t border-slate-800/80">
                      <p className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{v.city}</span>
                      </p>
                      <p className="flex items-center gap-3">
                        <Navigation className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span className="truncate">{v.address || 'Main Sports Ground'}</span>
                      </p>
                      <p className="flex items-center gap-3 capitalize">
                        <Layers className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>Surface: {v.surface}</span>
                      </p>
                      <p className="flex items-center gap-3">
                        <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>Capacity: {v.capacity} spectators</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default MatchesSchedulePage;
