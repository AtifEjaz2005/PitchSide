import { sendSuccess } from '../utils/apiResponse.js';
import {
  getMatchDetails,
  listAssignedMatches,
  saveTeamStartingLineup,
  submitPostMatchReport,
} from '../services/matchService.js';

export const getMatchById = async (req, res, next) => {
  try {
    const match = await getMatchDetails(req.params.id);
    return sendSuccess(res, 200, 'Match details retrieved.', { match });
  } catch (error) {
    next(error);
  }
};

export const getAssignedMatches = async (req, res, next) => {
  try {
    const matches = await listAssignedMatches(req.user._id);
    return sendSuccess(res, 200, 'Assigned matches retrieved.', { matches });
  } catch (error) {
    next(error);
  }
};

export const updateLineup = async (req, res, next) => {
  try {
    const match = await saveTeamStartingLineup(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Starting XI lineup saved.', { match });
  } catch (error) {
    next(error);
  }
};

export const submitMatchReport = async (req, res, next) => {
  try {
    const match = await submitPostMatchReport(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Post-match report submitted.', { match });
  } catch (error) {
    next(error);
  }
};
