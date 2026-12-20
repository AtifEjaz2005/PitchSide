import mongoose from 'mongoose';
import { PLAYER_POSITIONS } from '../constants/roles.js';

const lineupEntrySchema = new mongoose.Schema(
  {
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    position: { type: String, enum: [...PLAYER_POSITIONS, ''], default: '' },
    jerseyNumber: { type: Number, min: 1, max: 99 },
  },
  { _id: false }
);

const matchEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['goal', 'yellow_card', 'red_card', 'substitution'],
      required: true,
    },
    minute: { type: Number, min: 1, max: 130, required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assistBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    substitutedFor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, maxlength: 160, default: '' },
  },
  { _id: true }
);

const matchSchema = new mongoose.Schema(
  {
    tournamentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    round: { type: String, trim: true, maxlength: 40, default: 'Round 1' },
    teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
    officialId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, min: 30, max: 180, default: 90 },
    endsAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'postponed'],
      default: 'scheduled',
    },
    score: {
      teamA: { type: Number, min: 0, default: 0 },
      teamB: { type: Number, min: 0, default: 0 },
    },
    // Embedding Pattern: Starting XI lineups & match events retrieved with match details
    lineups: {
      teamA: [lineupEntrySchema],
      teamB: [lineupEntrySchema],
    },
    events: [matchEventSchema],
    reportNotes: { type: String, maxlength: 600, default: '' },
    reportSubmittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reportSubmittedAt: { type: Date },
  },
  { timestamps: true }
);

matchSchema.pre('validate', function () {
  if (this.scheduledAt) {
    const duration = this.durationMinutes || 90;
    this.endsAt = new Date(new Date(this.scheduledAt).getTime() + duration * 60000);
  }
});

matchSchema.index({ tournamentId: 1, status: 1, scheduledAt: 1 });
matchSchema.index({ venueId: 1, scheduledAt: 1 });
matchSchema.index({ teamA: 1, scheduledAt: 1 });
matchSchema.index({ teamB: 1, scheduledAt: 1 });
matchSchema.index({ officialId: 1, status: 1, scheduledAt: 1 });
matchSchema.index({ 'events.playerId': 1 });

const Match = mongoose.model('Match', matchSchema);
export default Match;
