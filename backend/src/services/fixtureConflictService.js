import Match from '../models/Match.js';

const createConflictError = (message) => {
  const err = new Error(message);
  err.statusCode = 409;
  return err;
};

export const assertNoScheduleConflicts = async ({
  venueId,
  teamA,
  teamB,
  scheduledAt,
  durationMinutes = 90,
  excludeMatchId = null,
}) => {
  const newStart = new Date(scheduledAt);
  const newEnd = new Date(newStart.getTime() + durationMinutes * 60000);

  const query = {
    status: { $ne: 'cancelled' },
    scheduledAt: { $lt: newEnd },
    endsAt: { $gt: newStart },
    $or: [
      { venueId },
      { teamA: { $in: [teamA, teamB] } },
      { teamB: { $in: [teamA, teamB] } },
    ],
  };

  if (excludeMatchId) {
    query._id = { $ne: excludeMatchId };
  }

  const conflict = await Match.findOne(query)
    .populate('venueId', 'name')
    .populate('teamA teamB', 'name');

  if (!conflict) return;

  if (conflict.venueId?._id.toString() === venueId.toString()) {
    throw createConflictError(
      `Venue double-booking: ${conflict.venueId.name} is already booked at ${new Date(
        conflict.scheduledAt
      ).toLocaleString()}.`
    );
  }

  const conflictingTeamIds = [conflict.teamA?._id.toString(), conflict.teamB?._id.toString()];
  const teamLabel = conflictingTeamIds.includes(teamA.toString())
    ? conflict.teamA?.name || 'Team A'
    : conflict.teamB?.name || 'Team B';

  throw createConflictError(
    `Team schedule conflict: ${teamLabel} already has a match at ${new Date(
      conflict.scheduledAt
    ).toLocaleString()}.`
  );
};
