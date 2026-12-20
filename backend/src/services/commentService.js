import Comment from '../models/Comment.js';
import Match from '../models/Match.js';
import Report from '../models/Report.js';
import { ROLES } from '../constants/roles.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const listMatchComments = async (matchId) => {
  const comments = await Comment.find({ matchId, isHidden: false })
    .populate('userId', 'name roles profile.avatarUrl')
    .sort({ createdAt: 1 });

  const byId = new Map();
  const roots = [];

  for (const c of comments) {
    const item = { ...c.toObject(), replies: [] };
    byId.set(c._id.toString(), item);
  }

  for (const item of byId.values()) {
    if (item.parentCommentId && byId.has(item.parentCommentId.toString())) {
      byId.get(item.parentCommentId.toString()).replies.push(item);
    } else if (!item.parentCommentId) {
      roots.push(item);
    }
  }

  return roots.reverse();
};

export const createMatchComment = async (matchId, userId, { content, parentCommentId }) => {
  const match = await Match.findById(matchId);
  if (!match) throw createError('Match not found.', 404);

  if (parentCommentId) {
    const parent = await Comment.findOne({ _id: parentCommentId, matchId, isHidden: false });
    if (!parent) throw createError('Parent comment not found.', 404);
  }

  const created = await Comment.create({
    matchId,
    userId,
    parentCommentId: parentCommentId || null,
    content,
  });

  return created.populate('userId', 'name roles profile.avatarUrl');
};

export const updateOwnComment = async (commentId, userId, content) => {
  const comment = await Comment.findById(commentId);
  if (!comment || comment.isHidden) throw createError('Comment not found.', 404);
  if (comment.userId.toString() !== userId.toString()) {
    throw createError('You can only edit your own comments.', 403);
  }

  comment.content = content;
  comment.isEdited = true;
  await comment.save();
  return comment.populate('userId', 'name roles profile.avatarUrl');
};

export const deleteMatchComment = async (commentId, user) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw createError('Comment not found.', 404);

  const isOwner = comment.userId.toString() === user._id.toString();
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  if (!isOwner && !isAdmin) {
    throw createError('You are not authorized to delete this comment.', 403);
  }

  await Comment.deleteMany({ $or: [{ _id: commentId }, { parentCommentId: commentId }] });
};

export const reportInappropriateComment = async (commentId, reporterId, { reason, description }) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw createError('Comment not found.', 404);

  return Report.create({
    reporterId,
    targetType: 'comment',
    targetId: commentId,
    reason,
    description: description || '',
  });
};
