import mongoose from 'mongoose';
import { PLAYER_POSITIONS } from '../constants/roles.js';

const rosterMemberSchema = new mongoose.Schema(
  {
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    teamRole: {
      type: String,
      enum: ['manager', 'captain', 'vice_captain', 'player'],
      default: 'player',
    },
    position: {
      type: String,
      enum: [...PLAYER_POSITIONS, ''],
      default: '',
    },
    jerseyNumber: {
      type: Number,
      min: 1,
      max: 99,
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const invitationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['invite', 'join_request'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [60, 'Team name cannot exceed 60 characters'],
    },
    shortCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [5, 'Short code cannot exceed 5 characters'],
      default: '',
    },
    logoUrl: { type: String, default: '' },
    description: { type: String, maxlength: 500, default: '' },
    city: { type: String, maxlength: 60, default: '' },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roster: [rosterMemberSchema],
    invitations: [invitationSchema],
    // Subset Pattern: frequently displayed team summary stats
    statsSummary: {
      matchesPlayed: { type: Number, default: 0, min: 0 },
      wins: { type: Number, default: 0, min: 0 },
      draws: { type: Number, default: 0, min: 0 },
      losses: { type: Number, default: 0, min: 0 },
      goalsFor: { type: Number, default: 0, min: 0 },
      goalsAgainst: { type: Number, default: 0, min: 0 },
      points: { type: Number, default: 0, min: 0 },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

teamSchema.index({ managerId: 1 });
teamSchema.index({ 'roster.playerId': 1 });

const Team = mongoose.model('Team', teamSchema);
export default Team;
