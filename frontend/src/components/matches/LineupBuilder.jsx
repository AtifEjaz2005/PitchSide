import { useState } from 'react';
import { Check, Users } from 'lucide-react';
import { PLAYER_POSITIONS } from '../../utils/roles';
import { saveLineupRequest } from '../../services/matchService';

const LineupBuilder = ({ match, teamSide, team, onSaved, onError }) => {
  const existing = match.lineups?.[teamSide] || [];
  const [selected, setSelected] = useState(
    existing.map((e) => ({
      playerId: e.playerId?._id || e.playerId,
      position: e.position || '',
      jerseyNumber: e.jerseyNumber || '',
    }))
  );
  const [saving, setSaving] = useState(false);

  const togglePlayer = (rosterItem) => {
    const pid = rosterItem.playerId?._id;
    if (!pid) return;
    const exists = selected.some((s) => s.playerId === pid);
    if (exists) {
      setSelected((prev) => prev.filter((s) => s.playerId !== pid));
    } else if (selected.length < 11) {
      setSelected((prev) => [
        ...prev,
        {
          playerId: pid,
          position: rosterItem.position || rosterItem.playerId?.profile?.position || '',
          jerseyNumber: rosterItem.jerseyNumber || '',
        },
      ]);
    }
  };

  const updateEntry = (playerId, field, value) => {
    setSelected((prev) =>
      prev.map((item) => (item.playerId === playerId ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async () => {
    if (selected.length === 0) {
      onError('Select at least 1 player for the Starting XI.');
      return;
    }
    setSaving(true);
    try {
      const res = await saveLineupRequest(match._id, { teamSide, players: selected });
      onSaved(res.data.match, `${team.name} Starting XI saved!`);
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to save lineup.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
          <Users className="h-4 w-4 text-emerald-400" />
          Starting XI Builder — {team.name}
        </h3>
        <span className="text-xs font-semibold text-emerald-300">{selected.length} / 11 Selected</span>
      </div>

      {team.roster?.length === 0 ? (
        <p className="text-xs text-slate-400">Your team has no players on its roster yet.</p>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {team.roster.map((r) => {
            const pid = r.playerId?._id;
            const entry = selected.find((s) => s.playerId === pid);
            return (
              <div
                key={pid}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                  entry ? 'border-emerald-500/60 bg-emerald-500/10' : 'border-slate-800 bg-slate-950'
                }`}
              >
                <button
                  type="button"
                  onClick={() => togglePlayer(r)}
                  className="flex items-center gap-2 text-left text-white font-medium cursor-pointer"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      entry ? 'border-emerald-400 bg-emerald-500 text-slate-950' : 'border-slate-600'
                    }`}
                  >
                    {entry && <Check className="h-3 w-3" />}
                  </span>
                  {r.playerId?.name}
                </button>

                {entry && (
                  <div className="flex items-center gap-2">
                    <select
                      value={entry.position}
                      onChange={(e) => updateEntry(pid, 'position', e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                    >
                      <option value="">Pos</option>
                      {PLAYER_POSITIONS.map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      placeholder="#"
                      value={entry.jerseyNumber}
                      onChange={(e) => updateEntry(pid, 'jerseyNumber', e.target.value)}
                      className="w-14 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={saving}
        onClick={handleSave}
        className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
      >
        {saving ? 'Saving Lineup...' : 'Save Starting XI'}
      </button>
    </div>
  );
};

export default LineupBuilder;
