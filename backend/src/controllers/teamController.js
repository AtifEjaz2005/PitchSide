import { sendSuccess } from '../utils/apiResponse.js';
import {
  createTeamRecord,
  getTeamDetails,
  listMyTeams,
  listTeams,
  updateTeamInfo,
} from '../services/teamService.js';
import {
  invitePlayerToTeam,
  removeRosterMember,
  requestJoinTeam,
  respondToTeamInvite,
  updateRosterMember,
} from '../services/teamRosterService.js';

export const createTeam = async (req, res, next) => {
  try {
    const team = await createTeamRecord(req.user, req.body);
    return sendSuccess(res, 201, 'Team created successfully.', { team });
  } catch (error) {
    next(error);
  }
};

export const getTeams = async (req, res, next) => {
  try {
    const teams = await listTeams(req.query);
    return sendSuccess(res, 200, 'Teams retrieved.', { teams });
  } catch (error) {
    next(error);
  }
};

export const getMyTeams = async (req, res, next) => {
  try {
    const teams = await listMyTeams(req.user._id);
    return sendSuccess(res, 200, 'Your teams retrieved.', { teams });
  } catch (error) {
    next(error);
  }
};

export const getTeamById = async (req, res, next) => {
  try {
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 200, 'Team details retrieved.', result);
  } catch (error) {
    next(error);
  }
};

export const updateTeam = async (req, res, next) => {
  try {
    const team = await updateTeamInfo(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Team updated successfully.', { team });
  } catch (error) {
    next(error);
  }
};

export const uploadTeamLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('Please choose a logo image file.');
      err.statusCode = 400;
      throw err;
    }
    const logoUrl = `/uploads/${req.file.filename}`;
    const team = await updateTeamInfo(req.params.id, req.user, { logoUrl });
    return sendSuccess(res, 200, 'Team logo uploaded.', { team });
  } catch (error) {
    next(error);
  }
};

export const invitePlayer = async (req, res, next) => {
  try {
    await invitePlayerToTeam(req.params.id, req.user, req.body.email);
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 201, 'Invitation sent to player.', result);
  } catch (error) {
    next(error);
  }
};

export const joinTeamRequest = async (req, res, next) => {
  try {
    await requestJoinTeam(req.params.id, req.user);
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 201, 'Join request submitted.', result);
  } catch (error) {
    next(error);
  }
};

export const respondInvitation = async (req, res, next) => {
  try {
    const { decision } = req.body;
    if (!['accepted', 'rejected'].includes(decision)) {
      const err = new Error('Decision must be accepted or rejected.');
      err.statusCode = 400;
      throw err;
    }
    await respondToTeamInvite(req.params.id, req.params.invitationId, req.user, decision);
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 200, `Request ${decision}.`, result);
  } catch (error) {
    next(error);
  }
};

export const updateMember = async (req, res, next) => {
  try {
    await updateRosterMember(req.params.id, req.params.memberId, req.user, req.body);
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 200, 'Roster member updated.', result);
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    await removeRosterMember(req.params.id, req.params.memberId, req.user);
    const result = await getTeamDetails(req.params.id);
    return sendSuccess(res, 200, 'Member removed from roster.', result);
  } catch (error) {
    next(error);
  }
};
