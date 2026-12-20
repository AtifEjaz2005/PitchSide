import User from '../models/User.js';
import Team from '../models/Team.js';
import Match from '../models/Match.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const updateMyProfile = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) throw createError('User not found.', 404);

  if (payload.name) user.name = payload.name;

  const profileFields = ['avatarUrl', 'age', 'position', 'bio', 'phone', 'city', 'companyName', 'website'];
  for (const field of profileFields) {
    if (payload[field] !== undefined) {
      user.profile[field] = payload[field] === '' && field === 'age' ? undefined : payload[field];
    }
  }

  await user.save();
  return user.toSafeObject();
};

export const updateMyAvatar = async (userId, avatarUrl) => {
  const user = await User.findById(userId);
  if (!user) throw createError('User not found.', 404);
  user.profile.avatarUrl = avatarUrl;
  await user.save();
  return user.toSafeObject();
};

export const listPlayers = async ({ search = '', position = '', role = 'player' }) => {
  const filter = { isSuspended: false };
  if (role) filter.roles = role;
  if (position) filter['profile.position'] = position;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { 'profile.city': { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .select('name roles profile statsSummary createdAt')
    .sort({ 'statsSummary.goals': -1, createdAt: -1 })
    .limit(50);

  return users;
};

export const getUserPublicProfile = async (userId) => {
  const user = await User.findById(userId).select('name roles profile statsSummary createdAt isSuspended');
  if (!user || user.isSuspended) {
    throw createError('Player profile not found.', 404);
  }

  const [teams, matchHistory] = await Promise.all([
    Team.find({ 'roster.playerId': userId, isActive: true }).select(
      'name shortCode logoUrl city statsSummary'
    ),
    Match.find({
      status: 'completed',
      $or: [
        { 'lineups.teamA.playerId': userId },
        { 'lineups.teamB.playerId': userId },
        { 'events.playerId': userId },
        { 'events.assistBy': userId },
      ],
    })
      .populate('teamA teamB', 'name shortCode')
      .populate('tournamentId', 'name')
      .select('tournamentId teamA teamB score scheduledAt round')
      .sort({ scheduledAt: -1 })
      .limit(20),
  ]);

  return { user, teams, matchHistory };
};

export const getMyPendingInvitations = async (userId) => {
  const teams = await Team.find({
    invitations: {
      $elemMatch: { userId, type: 'invite', status: 'pending' },
    },
  }).select('name shortCode logoUrl city managerId invitations');

  return teams.map((team) => {
    const invite = team.invitations.find(
      (i) => i.userId.toString() === userId.toString() && i.type === 'invite' && i.status === 'pending'
    );
    return {
      teamId: team._id,
      teamName: team.name,
      shortCode: team.shortCode,
      logoUrl: team.logoUrl,
      city: team.city,
      invitationId: invite._id,
      createdAt: invite.createdAt,
    };
  });
};
