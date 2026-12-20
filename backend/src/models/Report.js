import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: {
      type: String,
      enum: ['comment', 'user', 'match', 'team', 'feedback'],
      required: true,
    },
    targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
    reason: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, maxlength: 800, default: '' },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'resolved', 'dismissed'],
      default: 'open',
    },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolutionNote: { type: String, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reporterId: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
