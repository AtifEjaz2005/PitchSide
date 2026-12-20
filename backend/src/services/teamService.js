import Team from '../models/Team.js';
import { ROLES } from '../constants/roles.js';
import Tournament from '../models/Tournament.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const ensureTeamManagerAccess = (team, user) => {
  const isManager = team.managerId.toString() === user._id.toString();
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  if (!isManager && !isAdmin) {
    throw createError('Only the team manager or an admin can modify this team.', 403);
  }
};

export const createTeamRecord = async (user, payload) => {
  const existing = await Team.findOne({
    name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
  });
  if (existing) {
    throw createError('A team with this name already exists.', 409);
  }

  const initialRoster = user.roles.includes(ROLES.PLAYER)
    ? [{ playerId: user._id, teamRole: 'captain', position: user.profile?.position || '' }]
    : [];

  const team = await Team.create({
    name: payload.name.trim(),
    shortCode: payload.shortCode || payload.name.trim().slice(0, 3).toUpperCase(),
    logoUrl: payload.logoUrl || '',
    description: payload.description || '',
    city: payload.city || '',
    managerId: user._id,
    roster: initialRoster,
  });

  return team;
};

export const listTeams = async ({ search = '' }) => {
  const filter = { isActive: true };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
    ];
  }

  return Team.find(filter)
    .populate('managerId', 'name email')
    .select('name shortCode logoUrl description city managerId roster statsSummary createdAt')
    .sort({ 'statsSummary.points': -1, createdAt: -1 });
};

export const listMyTeams = async (userId) => {
  return Team.find({
    isActive: true,
    $or: [{ managerId: userId }, { 'roster.playerId': userId }],
  })
    .populate('managerId', 'name email')
    .sort({ createdAt: -1 });
};

export const getTeamDetails = async (teamId) => {
  const team = await Team.findById(teamId)
    .populate('managerId', 'name email profile.avatarUrl')
    .populate('roster.playerId', 'name email roles profile.avatarUrl profile.position statsSummary')
    .populate('invitations.userId', 'name email profile.position profile.avatarUrl');

  if (!team || !team.isActive) {
    throw createError('Team not found.', 404);
  }

  const tournamentHistory = await Tournament.find({ registeredTeams: teamId, isActive: true })
    .select('name format location startDate endDate status')
    .sort({ startDate: -1 });

  return {
    team,
    tournamentHistory,
  };
};

export const updateTeamInfo = async (teamId, user, payload) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);
  ensureTeamManagerAccess(team, user);

  const updatable = ['name', 'shortCode', 'description', 'city', 'logoUrl'];
  for (const field of updatable) {
    if (payload[field] !== undefined) team[field] = payload[field];
  }

  await team.save();
  return team;
};
