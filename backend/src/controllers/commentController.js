import { sendSuccess } from '../utils/apiResponse.js';
import {
  createMatchComment,
  deleteMatchComment,
  listMatchComments,
  reportInappropriateComment,
  updateOwnComment,
} from '../services/commentService.js';

export const getMatchComments = async (req, res, next) => {
  try {
    const comments = await listMatchComments(req.params.matchId);
    return sendSuccess(res, 200, 'Comments retrieved.', { comments });
  } catch (error) {
    next(error);
  }
};

export const postMatchComment = async (req, res, next) => {
  try {
    const comment = await createMatchComment(req.params.matchId, req.user._id, req.body);
    return sendSuccess(res, 201, 'Comment posted.', { comment });
  } catch (error) {
    next(error);
  }
};

export const editComment = async (req, res, next) => {
  try {
    const comment = await updateOwnComment(req.params.id, req.user._id, req.body.content);
    return sendSuccess(res, 200, 'Comment updated.', { comment });
  } catch (error) {
    next(error);
  }
};

export const removeComment = async (req, res, next) => {
  try {
    await deleteMatchComment(req.params.id, req.user);
    return sendSuccess(res, 200, 'Comment deleted.');
  } catch (error) {
    next(error);
  }
};

export const reportComment = async (req, res, next) => {
  try {
    const report = await reportInappropriateComment(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 201, 'Comment reported to administrators.', { report });
  } catch (error) {
    next(error);
  }
};
