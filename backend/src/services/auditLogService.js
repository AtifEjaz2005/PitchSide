import ActivityLogBucket from '../models/ActivityLogBucket.js';

export const appendAuditLog = async ({ category, actorId, action, targetId, summary }, session = null) => {
  const now = new Date();
  const bucketDate = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const entry = { actorId, action, targetId, summary, createdAt: now };

  const opts = session ? { session, new: true } : { new: true };
  const updated = await ActivityLogBucket.findOneAndUpdate(
    { category, bucketDate, count: { $lt: 50 } },
    { $push: { entries: entry }, $inc: { count: 1 } },
    opts
  );

  if (updated) return updated;

  const latest = await ActivityLogBucket.findOne({ category, bucketDate })
    .sort({ bucketSeq: -1 })
    .session(session || null);
  const nextSeq = latest ? latest.bucketSeq + 1 : 1;

  const [created] = await ActivityLogBucket.create(
    [{ category, bucketDate, bucketSeq: nextSeq, count: 1, entries: [entry] }],
    session ? { session } : undefined
  );
  return created;
};
