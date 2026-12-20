import { useState } from 'react';
import { ClipboardCheck, Plus, Trash2 } from 'lucide-react';
import { submitMatchReportRequest } from '../../services/matchService';

const MatchReportForm = ({ match, onSubmitted, onError }) => {
  const [scoreTeamA, setScoreTeamA] = useState(match.score?.teamA ?? 0);
  const [scoreTeamB, setScoreTeamB] = useState(match.score?.teamB ?? 0);
  const [reportNotes, setReportNotes] = useState(match.reportNotes || '');
  const [events, setEvents] = useState(
    (match.events || []).map((ev) => ({
      type: ev.type,
      minute: ev.minute,
      teamId: ev.teamId?._id || ev.teamId,
      playerId: ev.playerId?._id || ev.playerId,
      assistBy: ev.assistBy?._id || ev.assistBy || '',
      substitutedFor: ev.substitutedFor?._id || ev.substitutedFor || '',
    }))
  );
  const [submitting, setSubmitting] = useState(false);

  const getRosterForTeam = (teamId) => {
    if (teamId === match.teamA._id) return match.teamA.roster || [];
    if (teamId === match.teamB._id) return match.teamB.roster || [];
    return [];
  };

  const addEvent = () => {
    setEvents((prev) => [
      ...prev,
      { type: 'goal', minute: 1, teamId: match.teamA._id, playerId: '', assistBy: '', substitutedFor: '' },
    ]);
  };

  const updateEvent = (index, field, value) => {
    setEvents((prev) =>
      prev.map((ev, i) => {
        if (i !== index) return ev;
        const updated = { ...ev, [field]: value };
        if (field === 'teamId') {
          updated.playerId = '';
          updated.assistBy = '';
          updated.substitutedFor = '';
        }
        return updated;
      })
    );
  };

  const removeEvent = (index) => {
    setEvents((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanedEvents = events.map((ev) => ({
        ...ev,
        minute: Number(ev.minute),
        assistBy: ev.type === 'goal' && ev.assistBy ? ev.assistBy : undefined,
        substitutedFor: ev.type === 'substitution' && ev.substitutedFor ? ev.substitutedFor : undefined,
      }));
      const res = await submitMatchReportRequest(match._id, {
        scoreTeamA: Number(scoreTeamA),
        scoreTeamB: Number(scoreTeamB),
        events: cleanedEvents,
        reportNotes,
      });
      onSubmitted(res.data.match, 'Final match report saved & statistics synced!');
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to submit match report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-5">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <ClipboardCheck className="h-5 w-5 text-emerald-400" />
        Post-Match Result Report
      </h3>

      <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-950 p-4">
        <div>
          <label className="text-xs text-slate-400 block mb-1">{match.teamA.name} Score</label>
          <input
            type="number"
            min={0}
            max={50}
            value={scoreTeamA}
            onChange={(e) => setScoreTeamA(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-lg font-bold text-white"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">{match.teamB.name} Score</label>
          <input
            type="number"
            min={0}
            max={50}
            value={scoreTeamB}
            onChange={(e) => setScoreTeamB(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-lg font-bold text-white"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white">Match Events ({events.length})</span>
          <button
            type="button"
            onClick={addEvent}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Event
          </button>
        </div>

        {events.map((ev, idx) => {
          const roster = getRosterForTeam(ev.teamId);
          return (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-6 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <select
                value={ev.type}
                onChange={(e) => updateEvent(idx, 'type', e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
              >
                <option value="goal">Goal</option>
                <option value="yellow_card">Yellow Card</option>
                <option value="red_card">Red Card</option>
                <option value="substitution">Substitution</option>
              </select>
              <input
                type="number"
                min={1}
                max={130}
                value={ev.minute}
                onChange={(e) => updateEvent(idx, 'minute', e.target.value)}
                placeholder="Min"
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
              />
              <select
                value={ev.teamId}
                onChange={(e) => updateEvent(idx, 'teamId', e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
              >
                <option value={match.teamA._id}>{match.teamA.name}</option>
                <option value={match.teamB._id}>{match.teamB.name}</option>
              </select>
              <select
                required
                value={ev.playerId}
                onChange={(e) => updateEvent(idx, 'playerId', e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
              >
                <option value="">Select Player</option>
                {roster.map((r) => (
                  <option key={r.playerId._id} value={r.playerId._id}>{r.playerId.name}</option>
                ))}
              </select>
              {ev.type === 'goal' ? (
                <select
                  value={ev.assistBy}
                  onChange={(e) => updateEvent(idx, 'assistBy', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
                >
                  <option value="">Assist (Optional)</option>
                  {roster.map((r) => (
                    <option key={r.playerId._id} value={r.playerId._id}>{r.playerId.name}</option>
                  ))}
                </select>
              ) : ev.type === 'substitution' ? (
                <select
                  value={ev.substitutedFor}
                  onChange={(e) => updateEvent(idx, 'substitutedFor', e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
                >
                  <option value="">Player Off</option>
                  {roster.map((r) => (
                    <option key={r.playerId._id} value={r.playerId._id}>{r.playerId.name}</option>
                  ))}
                </select>
              ) : (
                <div className="hidden sm:block" />
              )}
              <button
                type="button"
                onClick={() => removeEvent(idx)}
                className="inline-flex items-center justify-center rounded-lg border border-red-500/30 px-2 py-1.5 text-red-300 hover:bg-red-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <textarea
        rows={2}
        placeholder="Official match notes (optional)..."
        value={reportNotes}
        onChange={(e) => setReportNotes(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
      />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
      >
        {submitting ? 'Submitting Report...' : match.status === 'completed' ? 'Update Match Report' : 'Submit Final Report'}
      </button>
    </form>
  );
};

export default MatchReportForm;
