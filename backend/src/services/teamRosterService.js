import Team from '../models/Team.js';
import User from '../models/User.js';
import { ensureTeamManagerAccess } from './teamService.js';
import { createNotification } from './notificationService.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const isMemberOfTeam = (team, userId) =>
  team.roster.some((m) => m.playerId.toString() === userId.toString());

const hasPendingInvite = (team, userId, type) =>
  team.invitations.some(
    (inv) =>
      inv.userId.toString() === userId.toString() &&
      inv.type === type &&
      inv.status === 'pending'
  );

export const invitePlayerToTeam = async (teamId, managerUser, email) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);
  ensureTeamManagerAccess(team, managerUser);

  const targetUser = await User.findOne({ email });
  if (!targetUser) throw createError('No user found with that email.', 404);
  if (isMemberOfTeam(team, targetUser._id)) {
    throw createError('This user is already on the team roster.', 409);
  }
  if (hasPendingInvite(team, targetUser._id, 'invite')) {
    throw createError('An invitation is already pending for this player.', 409);
  }

  team.invitations.push({
    userId: targetUser._id,
    type: 'invite',
    status: 'pending',
    invitedBy: managerUser._id,
  });

  await team.save();

  await createNotification({
  recipientId: targetUser._id,
  type: 'team_invite',
  title: 'New Team Invitation',
  message: `You were invited to join ${team.name}.`,
  link: '/profile',
});
  return team;
};

export const requestJoinTeam = async (teamId, playerUser) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);
  if (isMemberOfTeam(team, playerUser._id)) {
    throw createError('You are already a member of this team.', 409);
  }
  if (hasPendingInvite(team, playerUser._id, 'join_request')) {
    throw createError('You already have a pending join request for this team.', 409);
  }

  team.invitations.push({
    userId: playerUser._id,
    type: 'join_request',
    status: 'pending',
  });

  await team.save();
  await createNotification({
  recipientId: team.managerId,
  type: 'team_invite',
  title: 'New Squad Join Request',
  message: `${playerUser.name} requested to join ${team.name}.`,
  link: `/teams/${team._id}`,
});
  return team;
};

export const respondToTeamInvite = async (teamId, invitationId, currentUser, decision) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);

  const inv = team.invitations.id(invitationId);
  if (!inv || inv.status !== 'pending') {
    throw createError('Pending invitation not found.', 404);
  }

  if (inv.type === 'invite') {
    if (inv.userId.toString() !== currentUser._id.toString()) {
      throw createError('You can only respond to your own invitations.', 403);
    }
  } else {
    ensureTeamManagerAccess(team, currentUser);
  }

  inv.status = decision;
  if (decision === 'accepted' && !isMemberOfTeam(team, inv.userId)) {
    const player = await User.findById(inv.userId);
    team.roster.push({
      playerId: inv.userId,
      teamRole: 'player',
      position: player?.profile?.position || '',
    });
  }

  await team.save();
  return team;
};

export const updateRosterMember = async (teamId, memberId, managerUser, payload) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);
  ensureTeamManagerAccess(team, managerUser);

  const member = team.roster.find((m) => m.playerId.toString() === memberId);
  if (!member) throw createError('Member not found on this team roster.', 404);

  if (payload.teamRole !== undefined) member.teamRole = payload.teamRole;
  if (payload.position !== undefined) member.position = payload.position;
  if (payload.jerseyNumber !== undefined) {
    member.jerseyNumber = payload.jerseyNumber === '' ? undefined : Number(payload.jerseyNumber);
  }

  await team.save();
  return team;
};

export const removeRosterMember = async (teamId, memberId, currentUser) => {
  const team = await Team.findById(teamId);
  if (!team) throw createError('Team not found.', 404);

  const isSelfLeave = currentUser._id.toString() === memberId;
  if (!isSelfLeave) {
    ensureTeamManagerAccess(team, currentUser);
  }

  if (team.managerId.toString() === memberId) {
    throw createError('Team manager cannot be removed from their own team.', 400);
  }

  const before = team.roster.length;
  team.roster = team.roster.filter((m) => m.playerId.toString() !== memberId);
  if (team.roster.length === before) {
    throw createError('Member not found on this roster.', 404);
  }

  await team.save();
  return team;
};
