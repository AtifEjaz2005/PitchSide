import { sendSuccess } from '../utils/apiResponse.js';
import {
  getLeagueStandings,
  getMatchEventBreakdown,
  getPlayerPerformance,
  getTeamPerformance,
  getTopAssists,
  getTopScorers,
  getTournamentStats,
} from '../services/statsService.js';

export const fetchStandings = async (req, res, next) => {
  try {
    const standings = await getLeagueStandings(req.query.tournamentId || null);
    return sendSuccess(res, 200, 'League standings calculated.', { standings });
  } catch (error) {
    next(error);
  }
};

export const fetchTopScorers = async (req, res, next) => {
  try {
    const scorers = await getTopScorers(req.query.tournamentId || null, req.query.limit);
    return sendSuccess(res, 200, 'Top scorers retrieved.', { scorers });
  } catch (error) {
    next(error);
  }
};

export const fetchTopAssists = async (req, res, next) => {
  try {
    const assists = await getTopAssists(req.query.tournamentId || null, req.query.limit);
    return sendSuccess(res, 200, 'Top assist providers retrieved.', { assists });
  } catch (error) {
    next(error);
  }
};

export const fetchPlayerPerformance = async (req, res, next) => {
  try {
    const performance = await getPlayerPerformance(req.params.playerId);
    return sendSuccess(res, 200, 'Player analytics retrieved.', performance);
  } catch (error) {
    next(error);
  }
};

export const fetchTeamPerformance = async (req, res, next) => {
  try {
    const performance = await getTeamPerformance(req.params.teamId);
    return sendSuccess(res, 200, 'Team analytics retrieved.', { performance });
  } catch (error) {
    next(error);
  }
};

export const fetchTournamentStats = async (req, res, next) => {
  try {
    const stats = await getTournamentStats(req.params.tournamentId || null);
    return sendSuccess(res, 200, 'Tournament statistics retrieved.', stats);
  } catch (error) {
    next(error);
  }
};

export const fetchMatchStats = async (req, res, next) => {
  try {
    const breakdown = await getMatchEventBreakdown(req.params.matchId);
    return sendSuccess(res, 200, 'Match event breakdown retrieved.', { breakdown });
  } catch (error) {
    next(error);
  }
};
