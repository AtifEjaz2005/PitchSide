import mongoose from 'mongoose';
import Match from '../models/Match.js';
import { buildLeagueStandingsPipeline } from '../../../database/aggregations/leagueStandingsPipeline.js';
import { buildTopScorersPipeline } from '../../../database/aggregations/topScorersPipeline.js';
import { buildTopAssistsPipeline } from '../../../database/aggregations/topAssistsPipeline.js';
import { buildPlayerPerformancePipeline } from '../../../database/aggregations/playerPerformancePipeline.js';
import { buildTeamPerformancePipeline } from '../../../database/aggregations/teamPerformancePipeline.js';
import { buildTournamentStatsPipeline } from '../../../database/aggregations/tournamentStatsPipeline.js';
import { buildMatchStatsPipeline } from '../../../database/aggregations/matchStatsPipeline.js';

const toObjectId = (id, label = 'ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error(`Invalid ${label}.`);
    err.statusCode = 400;
    throw err;
  }
  return new mongoose.Types.ObjectId(id);
};

export const getLeagueStandings = async (tournamentId = null) => {
  const tid = tournamentId ? toObjectId(tournamentId, 'tournamentId') : null;
  return Match.aggregate(buildLeagueStandingsPipeline(tid));
};

export const getTopScorers = async (tournamentId = null, limit = 10) => {
  const tid = tournamentId ? toObjectId(tournamentId, 'tournamentId') : null;
  return Match.aggregate(buildTopScorersPipeline(tid, Number(limit) || 10));
};

export const getTopAssists = async (tournamentId = null, limit = 10) => {
  const tid = tournamentId ? toObjectId(tournamentId, 'tournamentId') : null;
  return Match.aggregate(buildTopAssistsPipeline(tid, Number(limit) || 10));
};

export const getPlayerPerformance = async (playerId) => {
  const pid = toObjectId(playerId, 'playerId');
  const [result] = await Match.aggregate(buildPlayerPerformancePipeline(pid));
  return {
    totals: result?.totals?.[0] || { matchesPlayed: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
    recentMatches: result?.recentMatches || [],
  };
};

export const getTeamPerformance = async (teamId) => {
  const tid = toObjectId(teamId, 'teamId');
  const [result] = await Match.aggregate(buildTeamPerformancePipeline(tid));
  return (
    result || {
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      cleanSheets: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      avgGoalsScored: 0,
      avgGoalsConceded: 0,
    }
  );
};

export const getTournamentStats = async (tournamentId = null) => {
  const tid = tournamentId ? toObjectId(tournamentId, 'tournamentId') : null;
  const [result] = await Match.aggregate(buildTournamentStatsPipeline(tid));
  const metrics = result?.completedMetrics?.[0] || {
    completedMatches: 0,
    totalGoals: 0,
    totalYellowCards: 0,
    totalRedCards: 0,
    avgGoalsPerMatch: 0,
  };
  return {
    matchCounts: result?.matchCounts || [],
    metrics: {
      ...metrics,
      avgGoalsPerMatch: Number((metrics.avgGoalsPerMatch || 0).toFixed(2)),
    },
  };
};

export const getMatchEventBreakdown = async (matchId) => {
  const mid = toObjectId(matchId, 'matchId');
  return Match.aggregate(buildMatchStatsPipeline(mid));
};
