import mongoose from 'mongoose';

const sponsorshipSchema = new mongoose.Schema(
  {
    sponsorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['player', 'team'], required: true },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
    title: {
      type: String,
      required: [true, 'Offer title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    offerAmount: { type: Number, required: true, min: [0, 'Offer amount must be non-negative'] },
    durationMonths: { type: Number, required: true, min: 1, max: 60 },
    terms: { type: String, required: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
    respondedAt: { type: Date },
  },
  { timestamps: true }
);

sponsorshipSchema.index({ sponsorId: 1, status: 1, createdAt: -1 });
sponsorshipSchema.index({ playerId: 1, status: 1 });
sponsorshipSchema.index({ teamId: 1, status: 1 });

const Sponsorship = mongoose.model('Sponsorship', sponsorshipSchema);
export default Sponsorship;
