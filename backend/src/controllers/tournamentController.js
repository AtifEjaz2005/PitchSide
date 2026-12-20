import { sendSuccess } from '../utils/apiResponse.js';
import {
  createTournamentRecord,
  getTournamentDetails,
  listTournaments,
  registerTeamInTournament,
  removeTeamFromTournament,
  updateTournamentInfo,
} from '../services/tournamentService.js';

export const createTournament = async (req, res, next) => {
  try {
    const tournament = await createTournamentRecord(req.user, req.body);
    return sendSuccess(res, 201, 'Tournament created successfully.', { tournament });
  } catch (error) {
    next(error);
  }
};

export const getTournaments = async (req, res, next) => {
  try {
    const tournaments = await listTournaments(req.query);
    return sendSuccess(res, 200, 'Tournaments retrieved.', { tournaments });
  } catch (error) {
    next(error);
  }
};

export const getTournamentById = async (req, res, next) => {
  try {
    const data = await getTournamentDetails(req.params.id);
    return sendSuccess(res, 200, 'Tournament details retrieved.', data);
  } catch (error) {
    next(error);
  }
};

export const updateTournament = async (req, res, next) => {
  try {
    const tournament = await updateTournamentInfo(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Tournament updated.', { tournament });
  } catch (error) {
    next(error);
  }
};

export const registerTeam = async (req, res, next) => {
  try {
    const data = await registerTeamInTournament(req.params.id, req.body.teamId, req.user);
    return sendSuccess(res, 200, 'Team registered in tournament.', data);
  } catch (error) {
    next(error);
  }
};

export const withdrawTeam = async (req, res, next) => {
  try {
    const data = await removeTeamFromTournament(req.params.id, req.params.teamId, req.user);
    return sendSuccess(res, 200, 'Team removed from tournament.', data);
  } catch (error) {
    next(error);
  }
};
