/**
 * Pipeline 3: Top Assist Providers Leaderboard
 * Input Collection: matches (completed)
 * Output: Players ranked by total assists
 */
export const buildTopAssistsPipeline = (tournamentObjectId = null, limit = 10) => {
  const matchStage = { status: 'completed' };
  if (tournamentObjectId) {
    matchStage.tournamentId = tournamentObjectId;
  }

  return [
    { $match: matchStage },
    { $unwind: '$events' },
    { $match: { 'events.type': 'goal', 'events.assistBy': { $ne: null } } },
    {
      $group: {
        _id: '$events.assistBy',
        assists: { $sum: 1 },
      },
    },
    { $sort: { assists: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
    {
      $project: {
        _id: 0,
        playerId: '$_id',
        playerName: '$player.name',
        position: '$player.profile.position',
        assists: 1,
      },
    },
  ];
};
