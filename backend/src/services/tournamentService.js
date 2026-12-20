import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Match from '../models/Match.js';
import { ROLES } from '../constants/roles.js';
import { createNotification } from './notificationService.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const ensureOrganizerAccess = (tournament, user) => {
  const isOwner = tournament.organizerId.toString() === user._id.toString();
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  if (!isOwner && !isAdmin) {
    throw createError('Only the tournament organizer or admin can perform this action.', 403);
  }
};

export const createTournamentRecord = async (user, payload) => {
  if (new Date(payload.endDate) < new Date(payload.startDate)) {
    throw createError('End date cannot be earlier than start date.', 400);
  }

  return Tournament.create({
    name: payload.name.trim(),
    description: payload.description || '',
    location: payload.location.trim(),
    format: payload.format || 'league',
    rules: payload.rules || undefined,
    startDate: payload.startDate,
    endDate: payload.endDate,
    maxTeams: payload.maxTeams || 16,
    organizerId: user._id,
  });
};

export const listTournaments = async ({ status = '', search = '' }) => {
  const filter = { isActive: true };
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  return Tournament.find(filter)
    .populate('organizerId', 'name email')
    .sort({ startDate: 1 });
};

export const getTournamentDetails = async (tournamentId) => {
  const tournament = await Tournament.findById(tournamentId)
    .populate('organizerId', 'name email')
    .populate('registeredTeams', 'name shortCode logoUrl city managerId');

  if (!tournament || !tournament.isActive) {
    throw createError('Tournament not found.', 404);
  }

  const fixtures = await Match.find({ tournamentId })
    .populate('teamA teamB', 'name shortCode logoUrl')
    .populate('venueId', 'name city')
    .populate('officialId', 'name')
    .sort({ scheduledAt: 1 });

  return { tournament, fixtures };
};

export const updateTournamentInfo = async (tournamentId, user, payload) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) throw createError('Tournament not found.', 404);
  ensureOrganizerAccess(tournament, user);

  const fields = ['name', 'description', 'location', 'format', 'rules', 'startDate', 'endDate', 'maxTeams', 'status'];
  for (const f of fields) {
    if (payload[f] !== undefined) tournament[f] = payload[f];
  }
  await tournament.save();
  return tournament;
};

export const registerTeamInTournament = async (tournamentId, teamId, user) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament || !tournament.isActive) throw createError('Tournament not found.', 404);
  if (tournament.status === 'completed') {
    throw createError('Cannot register teams in a completed tournament.', 400);
  }

  const team = await Team.findById(teamId);
  if (!team || !team.isActive) throw createError('Team not found.', 404);

  const isTeamManager = team.managerId.toString() === user._id.toString();
  const isOrganizer = tournament.organizerId.toString() === user._id.toString();
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  if (!isTeamManager && !isOrganizer && !isAdmin) {
    throw createError('You are not authorized to register this team.', 403);
  }

  const alreadyRegistered = tournament.registeredTeams.some((id) => id.toString() === teamId.toString());
  if (alreadyRegistered) {
    throw createError('This team is already registered in the tournament.', 409);
  }

  if (tournament.registeredTeams.length >= tournament.maxTeams) {
    throw createError('Tournament has reached its maximum team limit.', 400);
  }

  tournament.registeredTeams.push(teamId);
  await tournament.save();

  await createNotification({
  recipientId: team.managerId,
  type: 'tournament',
  title: 'Tournament Registration Confirmed',
  message: `${team.name} is registered in ${tournament.name}.`,
  link: `/tournaments/${tournament._id}`,
});
  return getTournamentDetails(tournamentId);
};

export const removeTeamFromTournament = async (tournamentId, teamId, user) => {
  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) throw createError('Tournament not found.', 404);
  ensureOrganizerAccess(tournament, user);

  tournament.registeredTeams = tournament.registeredTeams.filter(
    (id) => id.toString() !== teamId.toString()
  );
  await tournament.save();
  return getTournamentDetails(tournamentId);
};
