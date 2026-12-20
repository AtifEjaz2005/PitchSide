import User from '../models/User.js';
import Team from '../models/Team.js';
import Sponsorship from '../models/Sponsorship.js';
import { ROLES } from '../constants/roles.js';
import { createNotification } from './notificationService.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const discoverPlayersForSponsorship = async ({
  search = '',
  position = '',
  minGoals = 0,
  minAssists = 0,
}) => {
  const match = {
    isSuspended: false,
    roles: ROLES.PLAYER,
    'statsSummary.goals': { $gte: Number(minGoals) || 0 },
    'statsSummary.assists': { $gte: Number(minAssists) || 0 },
  };
  if (position) match['profile.position'] = position;
  if (search) {
    match.$or = [
      { name: { $regex: search, $options: 'i' } },
      { 'profile.city': { $regex: search, $options: 'i' } },
    ];
  }

  return User.aggregate([
    { $match: match },
    {
      $addFields: {
        rankingScore: {
          $add: [
            { $multiply: ['$statsSummary.goals', 4] },
            { $multiply: ['$statsSummary.assists', 3] },
            '$statsSummary.matchesPlayed',
          ],
        },
      },
    },
    { $sort: { rankingScore: -1, 'statsSummary.goals': -1 } },
    { $limit: 40 },
    {
      $project: {
        name: 1,
        profile: 1,
        statsSummary: 1,
        rankingScore: 1,
      },
    },
  ]);
};

export const discoverTeamsForSponsorship = async ({ search = '' }) => {
  const filter = { isActive: true };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
    ];
  }
  return Team.find(filter)
    .populate('managerId', 'name')
    .select('name shortCode logoUrl city statsSummary managerId roster')
    .sort({ 'statsSummary.points': -1, 'statsSummary.wins': -1 })
    .limit(30);
};

export const createSponsorshipOffer = async (sponsorUser, payload) => {
  const { targetType, targetId, title, offerAmount, durationMonths, terms } = payload;

  if (targetType === 'player') {
    const player = await User.findById(targetId);
    if (!player || player.isSuspended) throw createError('Target player not found.', 404);
  } else {
    const team = await Team.findById(targetId);
    if (!team || !team.isActive) throw createError('Target team not found.', 404);
  }

  const offer = await Sponsorship.create({
    sponsorId: sponsorUser._id,
    targetType,
    playerId: targetType === 'player' ? targetId : null,
    teamId: targetType === 'team' ? targetId : null,
    title,
    offerAmount,
    durationMonths,
    terms,
  });

  const recipientId =
  targetType === 'player' ? targetId : (await Team.findById(targetId))?.managerId;
await createNotification({
  recipientId,
  type: 'sponsorship',
  title: 'New Sponsorship Offer',
  message: `${sponsorUser.name} sent an offer: "${title}" ($${offerAmount}).`,
  link: '/sponsors',
});

  return offer.populate([
    { path: 'sponsorId', select: 'name profile.companyName' },
    { path: 'playerId', select: 'name profile.position' },
    { path: 'teamId', select: 'name shortCode' },
  ]);
};

export const listMySponsorships = async (userId) => {
  const managedTeams = await Team.find({ managerId: userId }).select('_id');
  const teamIds = managedTeams.map((t) => t._id);

  return Sponsorship.find({
    $or: [{ sponsorId: userId }, { playerId: userId }, { teamId: { $in: teamIds } }],
  })
    .populate('sponsorId', 'name email profile.companyName')
    .populate('playerId', 'name profile.position statsSummary')
    .populate('teamId', 'name shortCode managerId')
    .sort({ createdAt: -1 });
};

export const respondToSponsorshipOffer = async (offerId, user, decision) => {
  const offer = await Sponsorship.findById(offerId);
  if (!offer) throw createError('Sponsorship offer not found.', 404);
  if (offer.status !== 'pending') {
    throw createError(`This offer has already been ${offer.status}.`, 400);
  }

  if (decision === 'cancelled') {
    const isSponsor = offer.sponsorId.toString() === user._id.toString();
    if (!isSponsor && !user.roles.includes(ROLES.ADMIN)) {
      throw createError('Only the sponsor can cancel a pending offer.', 403);
    }
  } else {
    let isAuthorizedRecipient = false;
    if (offer.targetType === 'player') {
      isAuthorizedRecipient = offer.playerId?.toString() === user._id.toString();
    } else if (offer.teamId) {
      const team = await Team.findById(offer.teamId);
      isAuthorizedRecipient = team?.managerId.toString() === user._id.toString();
    }
    if (!isAuthorizedRecipient && !user.roles.includes(ROLES.ADMIN)) {
      throw createError('Only the offer recipient can accept or reject this offer.', 403);
    }
  }

  offer.status = decision;
  offer.respondedAt = new Date();
  await offer.save();

  await createNotification({
  recipientId: offer.sponsorId,
  type: 'sponsorship',
  title: `Sponsorship Offer ${decision}`,
  message: `Your sponsorship offer "${offer.title}" was ${decision}.`,
  link: '/sponsors',
});
  return offer;
};
