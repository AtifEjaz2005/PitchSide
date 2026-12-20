import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true,
      minlength: [3, 'Tournament name must be at least 3 characters'],
      maxlength: [80, 'Tournament name cannot exceed 80 characters'],
    },
    description: { type: String, maxlength: 800, default: '' },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 100 },
    format: {
      type: String,
      enum: ['league', 'knockout', 'group_knockout'],
      default: 'league',
    },
    rules: { type: String, maxlength: 1500, default: 'Standard FIFA rules. Win = 3 pts, Draw = 1 pt.' },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
    maxTeams: { type: Number, min: 2, max: 64, default: 16 },
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    registeredTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed'],
      default: 'upcoming',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

tournamentSchema.index({ organizerId: 1, status: 1 });
tournamentSchema.index({ status: 1, startDate: 1 });
tournamentSchema.index({ registeredTeams: 1 });

const Tournament = mongoose.model('Tournament', tournamentSchema);
export default Tournament;
