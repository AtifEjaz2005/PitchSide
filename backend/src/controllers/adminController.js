import { sendSuccess } from '../utils/apiResponse.js';
import {
  getPlatformOverview,
  listAdminEntities,
  listAdminUsers,
  moderateCommentVisibility,
  resolveReportRecord,
  setUserSuspension,
  toggleTeamStatus,
  toggleTournamentStatus,
} from '../services/adminService.js';

export const fetchOverview = async (req, res, next) => {
  try {
    const data = await getPlatformOverview();
    return sendSuccess(res, 200, 'Platform overview retrieved.', data);
  } catch (error) {
    next(error);
  }
};

export const fetchUsers = async (req, res, next) => {
  try {
    const users = await listAdminUsers(req.query);
    return sendSuccess(res, 200, 'Users retrieved.', { users });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await setUserSuspension(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 200, 'User account status updated.', { user });
  } catch (error) {
    next(error);
  }
};

export const fetchEntities = async (req, res, next) => {
  try {
    const data = await listAdminEntities();
    return sendSuccess(res, 200, 'Admin management lists retrieved.', data);
  } catch (error) {
    next(error);
  }
};

export const updateTeamStatus = async (req, res, next) => {
  try {
    const team = await toggleTeamStatus(req.params.id, req.body.isActive);
    return sendSuccess(res, 200, 'Team status updated.', { team });
  } catch (error) {
    next(error);
  }
};

export const updateTournamentStatus = async (req, res, next) => {
  try {
    const tournament = await toggleTournamentStatus(req.params.id, req.body.isActive);
    return sendSuccess(res, 200, 'Tournament status updated.', { tournament });
  } catch (error) {
    next(error);
  }
};

export const updateCommentVisibility = async (req, res, next) => {
  try {
    const comment = await moderateCommentVisibility(req.params.id, req.user._id, req.body.isHidden);
    return sendSuccess(res, 200, 'Comment moderation updated.', { comment });
  } catch (error) {
    next(error);
  }
};

export const updateReportStatus = async (req, res, next) => {
  try {
    const report = await resolveReportRecord(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 200, 'Report status updated.', { report });
  } catch (error) {
    next(error);
  }
};
