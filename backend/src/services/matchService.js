import mongoose from 'mongoose';
import Match from '../models/Match.js';
import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';
import { ROLES } from '../constants/roles.js';
import { appendAuditLog } from './auditLogService.js';
import { syncPlayerStatsSummary, syncTeamStatsSummary } from './statsSyncService.js';
import { notifyUsers } from './notificationService.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const getMatchDetails = async (matchId) => {
  const match = await Match.findById(matchId)
    .populate('tournamentId', 'name format organizerId')
    .populate('venueId', 'name city surface')
    .populate('officialId', 'name email')
    .populate('reportSubmittedBy', 'name')
    .populate({
      path: 'teamA teamB',
      select: 'name shortCode logoUrl managerId roster',
      populate: { path: 'roster.playerId', select: 'name profile.position profile.avatarUrl' },
    })
    .populate('lineups.teamA.playerId lineups.teamB.playerId', 'name profile.avatarUrl')
    .populate('events.playerId events.assistBy events.substitutedFor', 'name');

  if (!match) throw createError('Match not found.', 404);
  return match;
};

export const listAssignedMatches = async (officialId) => {
  return Match.find({ officialId })
    .populate('tournamentId', 'name')
    .populate('teamA teamB', 'name shortCode')
    .populate('venueId', 'name city')
    .sort({ scheduledAt: 1 });
};

export const saveTeamStartingLineup = async (matchId, user, { teamSide, players }) => {
  const match = await Match.findById(matchId);
  if (!match) throw createError('Match not found.', 404);
  if (match.status === 'cancelled') throw createError('Cannot set lineup for a cancelled match.', 400);

  const teamId = teamSide === 'teamA' ? match.teamA : match.teamB;
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);

  const isManager = team.managerId.toString() === user._id.toString();
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  if (!isManager && !isAdmin) {
    throw createError('Only the team manager or admin can submit this team lineup.', 403);
  }

  const uniqueIds = new Set(players.map((p) => p.playerId.toString()));
  if (uniqueIds.size !== players.length) {
    throw createError('Duplicate players are not allowed in the Starting XI.', 400);
  }

  const rosterIds = new Set(team.roster.map((r) => r.playerId.toString()));
  for (const entry of players) {
    if (!rosterIds.has(entry.playerId.toString())) {
      throw createError('All selected Starting XI players must belong to the team roster.', 400);
    }
  }

  match.lineups[teamSide] = players;
  await match.save();
  return getMatchDetails(matchId);
};

const validateMatchEvents = (events, teamA, teamB) => {
  const rosterMap = new Map([
    [teamA._id.toString(), new Set(teamA.roster.map((r) => r.playerId.toString()))],
    [teamB._id.toString(), new Set(teamB.roster.map((r) => r.playerId.toString()))],
  ]);

  for (const ev of events) {
    const teamSet = rosterMap.get(ev.teamId.toString());
    if (!teamSet) throw createError('Event teamId must belong to Team A or Team B.', 400);
    if (!teamSet.has(ev.playerId.toString())) {
      throw createError('Selected event player does not belong to that team roster.', 400);
    }
    if (ev.assistBy && !teamSet.has(ev.assistBy.toString())) {
      throw createError('Assist player must belong to the same team roster.', 400);
    }
    if (ev.substitutedFor && !teamSet.has(ev.substitutedFor.toString())) {
      throw createError('Substituted player must belong to the same team roster.', 400);
    }
  }
};

export const submitPostMatchReport = async (matchId, user, payload) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const match = await Match.findById(matchId).session(session);
    if (!match) throw createError('Match not found.', 404);
    if (match.status === 'cancelled') throw createError('Cannot report a cancelled match.', 400);

    const tournament = await Tournament.findById(match.tournamentId).session(session);
    const isOfficial = match.officialId?.toString() === user._id.toString();
    const isOrganizer = tournament?.organizerId.toString() === user._id.toString();
    const isAdmin = user.roles.includes(ROLES.ADMIN);
    if (!isOfficial && !isOrganizer && !isAdmin) {
      throw createError('Only the assigned match official, organizer, or admin can submit results.', 403);
    }

    const [teamA, teamB] = await Promise.all([
      Team.findById(match.teamA).session(session),
      Team.findById(match.teamB).session(session),
    ]);

    const events = payload.events || [];
    validateMatchEvents(events, teamA, teamB);

    const affectedPlayers = new Set([
      ...match.events.flatMap((e) => [e.playerId?.toString(), e.assistBy?.toString(), e.substitutedFor?.toString()]),
      ...events.flatMap((e) => [e.playerId?.toString(), e.assistBy?.toString(), e.substitutedFor?.toString()]),
      ...match.lineups.teamA.map((l) => l.playerId?.toString()),
      ...match.lineups.teamB.map((l) => l.playerId?.toString()),
    ].filter(Boolean));

    const wasCompleted = match.status === 'completed';
    match.score = { teamA: Number(payload.scoreTeamA), teamB: Number(payload.scoreTeamB) };
    match.events = events;
    match.reportNotes = payload.reportNotes || '';
    match.status = 'completed';
    match.reportSubmittedBy = user._id;
    match.reportSubmittedAt = new Date();
    await match.save({ session });

    await syncTeamStatsSummary([match.teamA, match.teamB], session);
    await syncPlayerStatsSummary([...affectedPlayers], session);
    await appendAuditLog(
      {
        category: 'match_audit',
        actorId: user._id,
        action: wasCompleted ? 'MATCH_REPORT_EDITED' : 'MATCH_REPORT_SUBMITTED',
        targetId: match._id,
        summary: `${teamA.name} ${match.score.teamA}-${match.score.teamB} ${teamB.name}`,
      },
      session
    );

    await session.commitTransaction();
    await notifyUsers([teamA.managerId, teamB.managerId], {
  type: 'result',
  title: 'Match Result Logged',
  message: `Final score: ${teamA.name} ${match.score.teamA} - ${match.score.teamB} ${teamB.name}.`,
  link: `/matches/${match._id}`,
});
    return getMatchDetails(matchId);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};
