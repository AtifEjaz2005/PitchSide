import User from '../models/User.js';
import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';
import Match from '../models/Match.js';
import Comment from '../models/Comment.js';
import Report from '../models/Report.js';
import Sponsorship from '../models/Sponsorship.js';
import ActivityLogBucket from '../models/ActivityLogBucket.js';
import { appendAuditLog } from './auditLogService.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const getPlatformOverview = async () => {
  const [users, suspendedUsers, teams, tournaments, matches, openReports, sponsorships, buckets] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isSuspended: true }),
      Team.countDocuments({ isActive: true }),
      Tournament.countDocuments({ isActive: true }),
      Match.countDocuments(),
      Report.countDocuments({ status: 'open' }),
      Sponsorship.countDocuments(),
      ActivityLogBucket.find()
        .populate('entries.actorId', 'name')
        .sort({ updatedAt: -1 })
        .limit(3),
    ]);

  const recentLogs = buckets.flatMap((b) => b.entries).slice(-20).reverse();

  return {
    metrics: { users, suspendedUsers, teams, tournaments, matches, openReports, sponsorships },
    recentLogs,
  };
};

export const listAdminUsers = async ({ search = '' }) => {
  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  return User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).limit(100);
};

export const setUserSuspension = async (targetUserId, adminId, { isSuspended, reason = '' }) => {
  if (targetUserId === adminId.toString()) {
    throw createError('You cannot suspend your own administrator account.', 400);
  }
  const user = await User.findById(targetUserId);
  if (!user) throw createError('User not found.', 404);

  user.isSuspended = Boolean(isSuspended);
  user.suspensionReason = isSuspended ? reason : '';
  await user.save();

  await appendAuditLog({
    category: 'admin_audit',
    actorId: adminId,
    action: isSuspended ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
    targetId: user._id,
    summary: `${user.email} (${isSuspended ? 'suspended' : 'activated'})`,
  });

  return user.toSafeObject();
};

export const listAdminEntities = async () => {
  const [teams, tournaments, comments, reports] = await Promise.all([
    Team.find().populate('managerId', 'name email').sort({ createdAt: -1 }).limit(50),
    Tournament.find().populate('organizerId', 'name email').sort({ createdAt: -1 }).limit(50),
    Comment.find()
      .populate('userId', 'name email')
      .populate('matchId', 'round scheduledAt')
      .sort({ createdAt: -1 })
      .limit(50),
    Report.find()
      .populate('reporterId', 'name email')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(50),
  ]);
  return { teams, tournaments, comments, reports };
};

export const toggleTeamStatus = async (teamId, isActive) => {
  const team = await Team.findByIdAndUpdate(teamId, { isActive: Boolean(isActive) }, { new: true });
  if (!team) throw createError('Team not found.', 404);
  return team;
};

export const toggleTournamentStatus = async (tournamentId, isActive) => {
  const tournament = await Tournament.findByIdAndUpdate(
    tournamentId,
    { isActive: Boolean(isActive) },
    { new: true }
  );
  if (!tournament) throw createError('Tournament not found.', 404);
  return tournament;
};

export const moderateCommentVisibility = async (commentId, adminId, isHidden) => {
  const comment = await Comment.findByIdAndUpdate(
    commentId,
    { isHidden: Boolean(isHidden) },
    { new: true }
  );
  if (!comment) throw createError('Comment not found.', 404);

  await appendAuditLog({
    category: 'admin_audit',
    actorId: adminId,
    action: isHidden ? 'COMMENT_HIDDEN' : 'COMMENT_RESTORED',
    targetId: comment._id,
    summary: `Comment ${isHidden ? 'hidden' : 'restored'} by moderator`,
  });

  return comment;
};

export const resolveReportRecord = async (reportId, adminId, { status, resolutionNote = '' }) => {
  const allowed = ['open', 'reviewed', 'resolved', 'dismissed'];
  if (!allowed.includes(status)) throw createError('Invalid report status.', 400);

  const report = await Report.findByIdAndUpdate(
    reportId,
    { status, resolutionNote, resolvedBy: adminId },
    { new: true }
  );
  if (!report) throw createError('Report not found.', 404);

  await appendAuditLog({
    category: 'admin_audit',
    actorId: adminId,
    action: 'REPORT_UPDATED',
    targetId: report._id,
    summary: `Report marked ${status}`,
  });

  return report;
};
