import mongoose from 'mongoose';

const auditEntrySchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    summary: { type: String, required: true, maxlength: 300 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const activityLogBucketSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['match_audit', 'admin_audit'],
      required: true,
    },
    bucketDate: { type: String, required: true }, // Format: YYYY-MM
    bucketSeq: { type: Number, required: true, min: 1 },
    count: { type: Number, default: 0, max: 50 },
    entries: [auditEntrySchema],
  },
  { timestamps: true }
);

activityLogBucketSchema.index({ category: 1, bucketDate: 1, bucketSeq: 1 }, { unique: true });

const ActivityLogBucket = mongoose.model('ActivityLogBucket', activityLogBucketSchema);
export default ActivityLogBucket;
