import Match from '../models/Match.js';
import Tournament from '../models/Tournament.js';
import Venue from '../models/Venue.js';
import { ensureOrganizerAccess } from './tournamentService.js';
import { assertNoScheduleConflicts } from './fixtureConflictService.js';
import { notifyUsers } from './notificationService.js';
import Team from '../models/Team.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const createFixtureRecord = async (user, payload) => {
  const { tournamentId, teamA, teamB, venueId, scheduledAt, durationMinutes = 90, round, officialId } = payload;

  if (teamA === teamB) {
    throw createError('Team A and Team B must be different teams.', 400);
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament || !tournament.isActive) throw createError('Tournament not found.', 404);
  ensureOrganizerAccess(tournament, user);

  const registeredIds = tournament.registeredTeams.map((id) => id.toString());
  if (!registeredIds.includes(teamA) || !registeredIds.includes(teamB)) {
    throw createError('Both teams must be registered in this tournament before scheduling.', 400);
  }

  const venue = await Venue.findById(venueId);
  if (!venue || !venue.isActive) throw createError('Selected venue is not active.', 400);

  await assertNoScheduleConflicts({ venueId, teamA, teamB, scheduledAt, durationMinutes });

  const match = await Match.create({
    tournamentId,
    teamA,
    teamB,
    venueId,
    officialId: officialId || undefined,
    scheduledAt,
    durationMinutes,
    round: round || 'Round 1',
  });

  const [tA, tB] = await Promise.all([Team.findById(teamA), Team.findById(teamB)]);
await notifyUsers([tA?.managerId, tB?.managerId, officialId], {
  type: 'fixture',
  title: 'New Match Scheduled',
  message: `${tA?.name || 'Team A'} vs ${tB?.name || 'Team B'} on ${new Date(scheduledAt).toLocaleString()}.`,
  link: `/matches/${match._id}`,
});

  return Match.findById(match._id)
    .populate('teamA teamB', 'name shortCode logoUrl')
    .populate('venueId', 'name city')
    .populate('officialId', 'name');
};

export const listFixtures = async ({ tournamentId = '', status = '', teamId = '' }) => {
  const filter = {};
  if (tournamentId) filter.tournamentId = tournamentId;
  if (status) filter.status = status;
  if (teamId) filter.$or = [{ teamA: teamId }, { teamB: teamId }];

  return Match.find(filter)
    .populate('tournamentId', 'name format')
    .populate('teamA teamB', 'name shortCode logoUrl')
    .populate('venueId', 'name city')
    .populate('officialId', 'name')
    .sort({ scheduledAt: 1 });
};

export const updateFixtureRecord = async (matchId, user, payload) => {
  const match = await Match.findById(matchId);
  if (!match) throw createError('Match fixture not found.', 404);

  const tournament = await Tournament.findById(match.tournamentId);
  ensureOrganizerAccess(tournament, user);

  if (match.status === 'completed') {
    throw createError('Completed matches cannot be rescheduled.', 400);
  }

  const nextVenue = payload.venueId || match.venueId;
  const nextScheduledAt = payload.scheduledAt || match.scheduledAt;
  const nextDuration = payload.durationMinutes || match.durationMinutes;
  const nextStatus = payload.status || match.status;

  if (nextStatus !== 'cancelled') {
    await assertNoScheduleConflicts({
      venueId: nextVenue,
      teamA: match.teamA,
      teamB: match.teamB,
      scheduledAt: nextScheduledAt,
      durationMinutes: nextDuration,
      excludeMatchId: match._id,
    });
  }

  match.venueId = nextVenue;
  match.scheduledAt = nextScheduledAt;
  match.durationMinutes = nextDuration;
  match.status = nextStatus;
  if (payload.round !== undefined) match.round = payload.round;
  if (payload.officialId !== undefined) match.officialId = payload.officialId || undefined;

  await match.save();
  return Match.findById(match._id)
    .populate('teamA teamB', 'name shortCode logoUrl')
    .populate('venueId', 'name city')
    .populate('officialId', 'name');
};

export const generateTournamentFixtures = async (tournamentId, user, { venueId, startDate, daysBetweenRounds = 3 }) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) throw createError('Tournament not found.', 404);
  ensureOrganizerAccess(tournament, user);

  const teams = tournament.registeredTeams.map((id) => id.toString());
  if (teams.length < 2) {
    throw createError('At least 2 registered teams are needed to generate fixtures.', 400);
  }

  const venue = await Venue.findById(venueId);
  if (!venue || !venue.isActive) throw createError('Selected venue is not active.', 400);

  const pairings = [];
  if (tournament.format === 'knockout') {
    for (let i = 0; i + 1 < teams.length; i += 2) {
      pairings.push({ teamA: teams[i], teamB: teams[i + 1], round: 'Knockout Round 1' });
    }
  } else {
    let roundNum = 1;
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        pairings.push({ teamA: teams[i], teamB: teams[j], round: `Matchday ${roundNum}` });
        roundNum++;
      }
    }
  }

  const createdMatches = [];
  let slotTime = new Date(startDate);

  for (const pair of pairings) {
    // Advance time slot by 2 hours until a conflict-free slot is found
    let attempts = 0;
    while (attempts < 40) {
      try {
        await assertNoScheduleConflicts({
          venueId,
          teamA: pair.teamA,
          teamB: pair.teamB,
          scheduledAt: slotTime,
          durationMinutes: 90,
        });
        break;
      } catch {
        slotTime = new Date(slotTime.getTime() + 2 * 60 * 60 * 1000);
        attempts++;
      }
    }

    const created = await Match.create({
      tournamentId,
      teamA: pair.teamA,
      teamB: pair.teamB,
      venueId,
      scheduledAt: slotTime,
      durationMinutes: 90,
      round: pair.round,
    });
    createdMatches.push(created);
    slotTime = new Date(slotTime.getTime() + daysBetweenRounds * 24 * 60 * 60 * 1000);
  }

  return createdMatches;
};
